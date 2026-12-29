using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Threading;

namespace SkillportLauncher
{
    /// <summary>Распаковка, ярлыки, запуск и обслуживание установленной копии Skillport.</summary>
    internal static class AppInstaller
    {
        public static void ExtractZip(string zipPath, string destinationDir, IProgress<ExtractProgress> progress, CancellationToken ct)
        {
            string destRoot = Path.GetFullPath(destinationDir);
            if (Directory.Exists(destRoot)) Directory.Delete(destRoot, true);
            Directory.CreateDirectory(destRoot);
            string destPrefix = destRoot.EndsWith(Path.DirectorySeparatorChar.ToString()) ? destRoot : destRoot + Path.DirectorySeparatorChar;

            using (ZipArchive archive = ZipFile.OpenRead(zipPath))
            {
                long total = 0;
                int filesTotal = 0;
                foreach (ZipArchiveEntry entry in archive.Entries)
                {
                    if (string.IsNullOrEmpty(entry.Name)) continue;
                    total += entry.Length;
                    filesTotal++;
                }
                if (filesTotal == 0) throw new LauncherException("Архив Skillport пуст.", "Похоже, релиз собран неправильно.");

                long bytes = 0;
                int filesDone = 0;
                byte[] buffer = new byte[128 * 1024];
                Stopwatch clock = Stopwatch.StartNew();
                double lastReport = -1;

                foreach (ZipArchiveEntry entry in archive.Entries)
                {
                    ct.ThrowIfCancellationRequested();
                    if (string.IsNullOrEmpty(entry.Name)) continue;

                    string relative = entry.FullName.Replace('/', Path.DirectorySeparatorChar).Replace('\\', Path.DirectorySeparatorChar);
                    string target = Path.GetFullPath(Path.Combine(destRoot, relative));
                    if (!target.StartsWith(destPrefix, StringComparison.OrdinalIgnoreCase))
                    {
                        throw new LauncherException("Архив содержит недопустимый путь.", "Скачанный файл не похож на официальную сборку Skillport.");
                    }

                    string parent = Path.GetDirectoryName(target);
                    if (!string.IsNullOrEmpty(parent)) Directory.CreateDirectory(parent);

                    using (Stream input = entry.Open())
                    using (FileStream output = new FileStream(target, FileMode.Create, FileAccess.Write, FileShare.None, buffer.Length))
                    {
                        while (true)
                        {
                            ct.ThrowIfCancellationRequested();
                            int read = input.Read(buffer, 0, buffer.Length);
                            if (read <= 0) break;
                            output.Write(buffer, 0, read);
                            bytes += read;

                            double now = clock.Elapsed.TotalSeconds;
                            if (now - lastReport >= 0.1)
                            {
                                lastReport = now;
                                Report(progress, bytes, total, filesDone, filesTotal);
                            }
                        }
                    }

                    filesDone++;
                    Report(progress, bytes, total, filesDone, filesTotal);
                }

                Report(progress, total, total, filesTotal, filesTotal);
            }

            if (LocateExe(destRoot) == null)
            {
                throw new LauncherException(
                    "В архиве не найден Skillport.exe.",
                    "Похоже, релиз собран без приложения. Скачайте другой релиз или сообщите о проблеме в Issues.");
            }
        }

        private static void Report(IProgress<ExtractProgress> progress, long bytes, long total, int filesDone, int filesTotal)
        {
            if (progress == null) return;
            ExtractProgress update = new ExtractProgress();
            update.Bytes = bytes;
            update.Total = total;
            update.FilesDone = filesDone;
            update.FilesTotal = filesTotal;
            progress.Report(update);
        }

        public static string LocateExe(string directory)
        {
            try
            {
                if (string.IsNullOrEmpty(directory) || !Directory.Exists(directory)) return null;
                string direct = Path.Combine(directory, Config.ExeName);
                if (File.Exists(direct)) return direct;

                string[] found = Directory.GetFiles(directory, Config.ExeName, SearchOption.AllDirectories);
                if (found.Length == 0) return null;
                Array.Sort(found, delegate(string a, string b) { return a.Length.CompareTo(b.Length); });
                return found[0];
            }
            catch
            {
                return null;
            }
        }

        public static void CleanupOldVersions(string installRoot, string keepAppDir)
        {
            try
            {
                string appRoot = Path.Combine(installRoot, "app");
                if (Directory.Exists(appRoot) && !string.IsNullOrEmpty(keepAppDir))
                {
                    string keep = Path.GetFullPath(keepAppDir).TrimEnd(Path.DirectorySeparatorChar);
                    foreach (string dir in Directory.GetDirectories(appRoot))
                    {
                        if (string.Equals(Path.GetFullPath(dir).TrimEnd(Path.DirectorySeparatorChar), keep, StringComparison.OrdinalIgnoreCase)) continue;
                        try { Directory.Delete(dir, true); } catch { /* старая версия ещё используется — уберём в следующий раз */ }
                    }
                }

                string downloads = Path.Combine(installRoot, "downloads");
                if (Directory.Exists(downloads))
                {
                    foreach (string file in Directory.GetFiles(downloads))
                    {
                        try { File.Delete(file); } catch { }
                    }
                }
            }
            catch
            {
                // Очистка — необязательный шаг, ошибки не должны прерывать установку.
            }
        }

        public static void CreateShortcuts(InstalledState state, LauncherSettings settings)
        {
            if (Config.SkipShortcuts || state == null || string.IsNullOrEmpty(state.ExePath)) return;
            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            string desktopLink = Path.Combine(desktop, Config.ShortcutName);
            if (settings.DesktopShortcut)
            {
                TryCreateShortcut(desktopLink, state);
            }
            else
            {
                TryDelete(desktopLink);
            }

            string programs = Environment.GetFolderPath(Environment.SpecialFolder.Programs);
            if (!string.IsNullOrEmpty(programs))
            {
                TryCreateShortcut(Path.Combine(programs, Config.ShortcutName), state);
            }
        }

        public static void RemoveDesktopShortcut()
        {
            if (Config.SkipShortcuts) return;
            try
            {
                string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                TryDelete(Path.Combine(desktop, Config.ShortcutName));
            }
            catch { }
        }

        private static void TryCreateShortcut(string linkPath, InstalledState state)
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                if (shellType == null) return;
                dynamic shell = Activator.CreateInstance(shellType);
                dynamic link = shell.CreateShortcut(linkPath);
                link.TargetPath = state.ExePath;
                link.WorkingDirectory = state.AppDir;
                link.IconLocation = state.ExePath + ",0";
                link.Description = "Skillport — каталог навыков, MCP-серверов и плагинов для ИИ-агентов";
                link.Save();
            }
            catch
            {
                // Ярлык — удобство, а не обязательный шаг установки.
            }
        }

        private static void TryDelete(string file)
        {
            try { if (File.Exists(file)) File.Delete(file); } catch { }
        }

        public static void Launch(InstalledState state)
        {
            if (state == null || string.IsNullOrEmpty(state.ExePath) || !File.Exists(state.ExePath))
            {
                throw new LauncherException(
                    "Skillport.exe не найден в папке установки.",
                    "Возможно, файлы удалили вручную. Нажмите «Переустановить» — лаунчер скачает приложение заново.");
            }
            ProcessStartInfo info = new ProcessStartInfo(state.ExePath);
            info.WorkingDirectory = Path.GetDirectoryName(state.ExePath);
            info.UseShellExecute = true;
            Process.Start(info);
        }

        public static void OpenFolder(InstalledState state, string installDir)
        {
            try
            {
                if (state != null && !string.IsNullOrEmpty(state.ExePath) && File.Exists(state.ExePath))
                {
                    Process.Start("explorer.exe", "/select,\"" + state.ExePath + "\"");
                    return;
                }
                string target = Directory.Exists(installDir) ? installDir : Path.GetDirectoryName(installDir);
                if (!string.IsNullOrEmpty(target) && Directory.Exists(target))
                {
                    Process.Start("explorer.exe", "\"" + target + "\"");
                }
            }
            catch { }
        }

        public static void OpenUrl(string url)
        {
            try
            {
                ProcessStartInfo info = new ProcessStartInfo(url);
                info.UseShellExecute = true;
                Process.Start(info);
            }
            catch { }
        }

        /// <summary>Сравнивает версии по числовым частям: &lt;0 — a старее b, 0 — равны, &gt;0 — a новее b.</summary>
        public static int CompareVersions(string a, string b)
        {
            int[] left = ParseVersion(a);
            int[] right = ParseVersion(b);
            if (left == null || right == null) return string.Equals(a, b, StringComparison.OrdinalIgnoreCase) ? 0 : 0;
            int length = Math.Max(left.Length, right.Length);
            for (int i = 0; i < length; i++)
            {
                int x = i < left.Length ? left[i] : 0;
                int y = i < right.Length ? right[i] : 0;
                if (x != y) return x < y ? -1 : 1;
            }
            return 0;
        }

        private static int[] ParseVersion(string raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return null;
            string value = GitHubClient.NormalizeVersion(raw);
            int dash = value.IndexOf('-');
            if (dash >= 0) value = value.Substring(0, dash);
            string[] parts = value.Split('.');
            int[] numbers = new int[parts.Length];
            for (int i = 0; i < parts.Length; i++)
            {
                int parsed;
                if (!int.TryParse(parts[i], out parsed)) return null;
                numbers[i] = parsed;
            }
            return numbers.Length == 0 ? null : numbers;
        }
    }
}
