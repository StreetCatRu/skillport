using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading;

namespace SkillportLauncher
{
    /// <summary>
    /// Самообновление лаунчера: скачивает свежий Skillport-Launcher.exe из релиза,
    /// проверяет его версию и подменяет текущий exe. Запущенный exe на Windows
    /// переименовать можно, поэтому старый остаётся рядом как .old до перезапуска.
    /// </summary>
    internal static class LauncherUpdater
    {
        private const string OldSuffix = ".old";
        private const string NewSuffix = ".new";

        public static Version CurrentVersion
        {
            get
            {
                try
                {
                    Version version = Assembly.GetExecutingAssembly().GetName().Version;
                    if (version != null) return version;
                }
                catch { }
                return new Version(0, 0, 0, 0);
            }
        }

        public static string CurrentVersionText
        {
            get { return CurrentVersion.ToString(); }
        }

        public static string CurrentExePath
        {
            get
            {
                try
                {
                    string path = Process.GetCurrentProcess().MainModule.FileName;
                    if (!string.IsNullOrEmpty(path)) return Path.GetFullPath(path);
                }
                catch { }
                try
                {
                    string location = Assembly.GetExecutingAssembly().Location;
                    if (!string.IsNullOrEmpty(location)) return Path.GetFullPath(location);
                }
                catch { }
                return null;
            }
        }

        /// <summary>В релизе есть лаунчер новее текущего? Сравниваем версию релиза с версией сборки.</summary>
        public static bool HasUpdate(ReleaseInfo release)
        {
            if (release == null || release.LauncherAsset == null) return false;
            if (string.IsNullOrWhiteSpace(release.Version)) return false;
            return AppInstaller.CompareVersions(release.Version, CurrentVersionText) > 0;
        }

        /// <summary>Убирает старый exe, оставшийся от прошлого самообновления.</summary>
        public static void CleanupLeftovers()
        {
            string current = CurrentExePath;
            if (current == null) return;
            TryDelete(current + OldSuffix);
        }

        private static void TryDelete(string path)
        {
            try
            {
                if (File.Exists(path)) File.Delete(path);
            }
            catch { }
        }

        private static Version ReadFileVersion(string exePath)
        {
            try
            {
                FileVersionInfo info = FileVersionInfo.GetVersionInfo(exePath);
                Version parsed;
                if (!string.IsNullOrEmpty(info.FileVersion) && Version.TryParse(info.FileVersion.Trim(), out parsed))
                {
                    return parsed;
                }
                if (!string.IsNullOrEmpty(info.ProductVersion) && Version.TryParse(info.ProductVersion.Trim(), out parsed))
                {
                    return parsed;
                }
            }
            catch { }
            return null;
        }

        /// <summary>
        /// Скачивает новый exe рядом с текущим (в .new), проверяет, что его версия
        /// действительно новее, и возвращает путь к готовому файлу либо null.
        /// </summary>
        public static string Download(string url, long expectedSize, CancellationToken ct)
        {
            string current = CurrentExePath;
            if (string.IsNullOrEmpty(current)) return null;
            string staged = current + NewSuffix;
            try
            {
                if (File.Exists(staged)) File.Delete(staged);
            }
            catch
            {
                return null;
            }

            GitHubClient.DownloadFile(url, staged, expectedSize, null, ct);

            Version stagedVersion = ReadFileVersion(staged);
            if (stagedVersion == null || stagedVersion.CompareTo(CurrentVersion) <= 0)
            {
                TryDelete(staged);
                return null;
            }
            return staged;
        }

        /// <summary>Подменяет текущий exe скачанным. При ошибке возвращает всё как было.</summary>
        public static bool Apply(string stagedPath)
        {
            string current = CurrentExePath;
            if (string.IsNullOrEmpty(current) || string.IsNullOrEmpty(stagedPath) || !File.Exists(stagedPath)) return false;
            string backup = current + OldSuffix;
            try
            {
                if (File.Exists(backup)) File.Delete(backup);
                File.Move(current, backup);
                try
                {
                    File.Move(stagedPath, current);
                }
                catch
                {
                    try { File.Move(backup, current); } catch { }
                    return false;
                }
                return true;
            }
            catch
            {
                return false;
            }
        }

        /// <summary>Запускает обновлённый лаунчер; он сразу подхватит установленное приложение.</summary>
        public static bool StartUpdated()
        {
            string current = CurrentExePath;
            if (string.IsNullOrEmpty(current) || !File.Exists(current)) return false;
            try
            {
                ProcessStartInfo info = new ProcessStartInfo(current, "--autostart");
                info.UseShellExecute = false;
                info.WorkingDirectory = Path.GetDirectoryName(current);
                Process.Start(info);
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
