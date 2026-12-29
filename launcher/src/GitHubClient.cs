using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

namespace SkillportLauncher
{
    /// <summary>Ошибка с текстом для пользователя и подсказкой, что делать дальше.</summary>
    internal sealed class LauncherException : Exception
    {
        public readonly string Hint;

        public LauncherException(string message, string hint)
            : base(message)
        {
            Hint = hint;
        }
    }

    /// <summary>Запросы к GitHub: последний релиз и скачивание архива.</summary>
    internal static class GitHubClient
    {
        private const int BufferSize = 128 * 1024;

        public static ReleaseInfo FetchLatestRelease(CancellationToken ct)
        {
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(Config.LatestReleaseApiUrl);
            request.UserAgent = Config.UserAgent;
            request.Accept = "application/vnd.github+json";
            request.Timeout = 15000;
            request.ReadWriteTimeout = 15000;
            request.AllowAutoRedirect = true;

            using (ct.Register(delegate { TryAbort(request); }))
            {
                try
                {
                    string json;
                    using (WebResponse response = request.GetResponse())
                    using (Stream stream = response.GetResponseStream())
                    using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
                    {
                        json = reader.ReadToEnd();
                    }
                    ct.ThrowIfCancellationRequested();
                    return ParseRelease(json);
                }
                catch (WebException ex)
                {
                    if (ct.IsCancellationRequested) throw new OperationCanceledException(ct);
                    throw MapWebException(ex, "Не удалось получить информацию о релизе.");
                }
                catch (LauncherException)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    if (ct.IsCancellationRequested) throw new OperationCanceledException(ct);
                    throw new LauncherException("Не удалось разобрать ответ GitHub.", ex.Message);
                }
            }
        }

        private static ReleaseInfo ParseRelease(string json)
        {
            JavaScriptSerializer serializer = new JavaScriptSerializer();
            Dictionary<string, object> data = serializer.Deserialize<Dictionary<string, object>>(json);
            if (data == null) throw new LauncherException("GitHub вернул пустой ответ о релизе.", null);

            ReleaseInfo release = new ReleaseInfo();
            release.TagName = GetString(data, "tag_name") ?? string.Empty;
            release.Title = GetString(data, "name") ?? string.Empty;
            release.PageUrl = GetString(data, "html_url") ?? Config.LatestReleasePageUrl;
            release.PublishedAt = GetString(data, "published_at") ?? string.Empty;
            release.Version = NormalizeVersion(release.TagName);
            if (release.Version.Length == 0) release.Version = NormalizeVersion(release.Title);
            if (release.Version.Length == 0)
            {
                throw new LauncherException("В последнем релизе GitHub не указан номер версии.", null);
            }

            object assetsValue;
            if (data.TryGetValue("assets", out assetsValue) && assetsValue != null)
            {
                IEnumerable assets = assetsValue as IEnumerable;
                if (assets != null)
                {
                    foreach (object entry in assets)
                    {
                        Dictionary<string, object> assetData = entry as Dictionary<string, object>;
                        if (assetData == null) continue;
                        string name = GetString(assetData, "name");
                        string url = GetString(assetData, "browser_download_url");
                        if (string.IsNullOrEmpty(name) || string.IsNullOrEmpty(url)) continue;

                        long size = 0;
                        object sizeValue;
                        if (assetData.TryGetValue("size", out sizeValue) && sizeValue != null)
                        {
                            try { size = Convert.ToInt64(sizeValue); } catch { size = 0; }
                        }

                        bool isZip = name.EndsWith(".zip", StringComparison.OrdinalIgnoreCase);
                        bool looksLikeWindowsBuild =
                            name.IndexOf("win-x64", StringComparison.OrdinalIgnoreCase) >= 0 ||
                            (name.IndexOf("win", StringComparison.OrdinalIgnoreCase) >= 0 &&
                             name.IndexOf("x64", StringComparison.OrdinalIgnoreCase) >= 0);

                        if (release.Asset == null && isZip && looksLikeWindowsBuild)
                        {
                            release.Asset = new ReleaseAsset { Name = name, Size = size, DownloadUrl = url };
                        }
                        else if (release.LauncherAsset == null &&
                                 string.Equals(name, Config.LauncherAssetName, StringComparison.OrdinalIgnoreCase))
                        {
                            release.LauncherAsset = new ReleaseAsset { Name = name, Size = size, DownloadUrl = url };
                        }
                    }
                }
            }

            if (release.Asset == null)
            {
                throw new LauncherException(
                    "В последнем релизе нет архива Skillport для Windows.",
                    "Нужен файл Skillport-…-win-x64.zip в ассетах релиза " + Config.Owner + "/" + Config.Repo + ".");
            }
            return release;
        }

        public static void DownloadFile(
            string url,
            string destinationPath,
            long expectedSize,
            IProgress<TransferProgress> progress,
            CancellationToken ct)
        {
            string directory = Path.GetDirectoryName(destinationPath);
            if (!string.IsNullOrEmpty(directory)) Directory.CreateDirectory(directory);

            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.UserAgent = Config.UserAgent;
            request.Timeout = 30000;
            request.ReadWriteTimeout = 60000;
            request.AllowAutoRedirect = true;

            using (ct.Register(delegate { TryAbort(request); }))
            {
                try
                {
                    using (WebResponse response = request.GetResponse())
                    using (Stream input = response.GetResponseStream())
                    using (FileStream output = new FileStream(destinationPath, FileMode.Create, FileAccess.Write, FileShare.None, BufferSize))
                    {
                        long total = response.ContentLength > 0 ? response.ContentLength : expectedSize;
                        if (total < 0) total = 0;

                        byte[] buffer = new byte[BufferSize];
                        long bytes = 0;
                        long lastReportBytes = 0;
                        double speed = 0;
                        Stopwatch clock = Stopwatch.StartNew();
                        double lastReportTime = 0;

                        while (true)
                        {
                            ct.ThrowIfCancellationRequested();
                            int read = input.Read(buffer, 0, buffer.Length);
                            if (read <= 0) break;
                            output.Write(buffer, 0, read);
                            bytes += read;

                            double now = clock.Elapsed.TotalSeconds;
                            if (now - lastReportTime >= 0.12)
                            {
                                double delta = now - lastReportTime;
                                double instant = delta > 0 ? (bytes - lastReportBytes) / delta : 0;
                                speed = speed <= 0 ? instant : speed * 0.72 + instant * 0.28;
                                lastReportBytes = bytes;
                                lastReportTime = now;
                                Report(progress, bytes, total, speed);
                            }
                        }

                        output.Flush();
                        double elapsed = clock.Elapsed.TotalSeconds;
                        if (speed <= 0 && elapsed > 0) speed = bytes / elapsed;
                        Report(progress, bytes, total, speed);
                    }
                    ct.ThrowIfCancellationRequested();
                }
                catch (WebException ex)
                {
                    if (ct.IsCancellationRequested) throw new OperationCanceledException(ct);
                    throw MapWebException(ex, "Не удалось скачать архив Skillport.");
                }
                catch (IOException)
                {
                    if (ct.IsCancellationRequested) throw new OperationCanceledException(ct);
                    throw;
                }
                catch (Exception)
                {
                    if (ct.IsCancellationRequested) throw new OperationCanceledException(ct);
                    throw;
                }
            }
        }

        private static void Report(IProgress<TransferProgress> progress, long bytes, long total, double speed)
        {
            if (progress == null) return;
            TransferProgress update = new TransferProgress();
            update.Bytes = bytes;
            update.Total = total;
            update.BytesPerSecond = speed;
            progress.Report(update);
        }

        private static LauncherException MapWebException(WebException ex, string prefix)
        {
            HttpWebResponse response = ex.Response as HttpWebResponse;
            if (response != null)
            {
                int code = (int)response.StatusCode;
                if (code == 404)
                {
                    return new LauncherException(
                        "На GitHub пока нет опубликованных релизов Skillport.",
                        "Лаунчер скачивает готовую сборку из раздела Releases репозитория " + Config.Owner + "/" + Config.Repo + ".");
                }
                if (code == 403 || code == 429)
                {
                    return new LauncherException(
                        "GitHub временно ограничил число запросов.",
                        "Подождите несколько минут и попробуйте ещё раз.");
                }
                return new LauncherException(
                    prefix + " GitHub ответил ошибкой " + code + ".",
                    "Попробуйте ещё раз чуть позже или скачайте релиз вручную со страницы " + Config.ReleasesUrl + ".");
            }

            switch (ex.Status)
            {
                case WebExceptionStatus.NameResolutionFailure:
                case WebExceptionStatus.ConnectFailure:
                case WebExceptionStatus.Timeout:
                    return new LauncherException(
                        "Не удалось связаться с GitHub.",
                        "Проверьте подключение к интернету и попробуйте ещё раз.");
                case WebExceptionStatus.TrustFailure:
                    return new LauncherException(
                        "Не удалось проверить защищённое соединение с GitHub.",
                        "Проверьте системное время и дату на компьютере, затем повторите попытку.");
                default:
                    return new LauncherException(
                        prefix,
                        "Проверьте подключение к интернету и попробуйте ещё раз. (" + ex.Status + ")");
            }
        }

        private static void TryAbort(HttpWebRequest request)
        {
            try { request.Abort(); }
            catch { /* запрос уже завершён */ }
        }

        private static string GetString(Dictionary<string, object> data, string key)
        {
            object value;
            if (data.TryGetValue(key, out value) && value != null) return Convert.ToString(value);
            return null;
        }

        public static string NormalizeVersion(string raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return string.Empty;
            string value = raw.Trim();
            int space = value.IndexOf(' ');
            if (space > 0) value = value.Substring(0, space);
            value = value.TrimStart('v', 'V');
            int plus = value.IndexOf('+');
            if (plus > 0) value = value.Substring(0, plus);
            return value.Trim();
        }
    }
}
