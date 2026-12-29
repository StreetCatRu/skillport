using System;
using System.Collections.Generic;
using System.IO;
using System.Web.Script.Serialization;

namespace SkillportLauncher
{
    /// <summary>Чтение и запись небольших JSON-файлов (настройки лаунчера и отметка об установке).</summary>
    internal static class Storage
    {
        private static readonly JavaScriptSerializer Serializer = new JavaScriptSerializer();

        public static LauncherSettings LoadSettings()
        {
            LauncherSettings settings = new LauncherSettings();
            settings.InstallDir = Config.DefaultInstallDir;
            try
            {
                string file = Config.SettingsFile;
                if (!File.Exists(file)) return settings;
                Dictionary<string, object> data = Serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(file));
                if (data == null) return settings;
                object value;
                if (data.TryGetValue("installDir", out value) && value is string && ((string)value).Trim().Length > 0)
                {
                    settings.InstallDir = Path.GetFullPath(((string)value).Trim());
                }
                if (data.TryGetValue("desktopShortcut", out value) && value is bool)
                {
                    settings.DesktopShortcut = (bool)value;
                }
                if (data.TryGetValue("launchAfterInstall", out value) && value is bool)
                {
                    settings.LaunchAfterInstall = (bool)value;
                }
            }
            catch
            {
                // Повреждённый файл настроек не должен мешать запуску — используем значения по умолчанию.
            }
            if (Config.HomeOverride != null)
            {
                /* В песочнице не даём сохранённому пути увести установку за её пределы. */
                string root = Config.HomeOverride.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
                if (!settings.InstallDir.StartsWith(root, StringComparison.OrdinalIgnoreCase))
                {
                    settings.InstallDir = Config.DefaultInstallDir;
                }
            }
            return settings;
        }

        public static void SaveSettings(LauncherSettings settings)
        {
            try
            {
                string file = Config.SettingsFile;
                Directory.CreateDirectory(Path.GetDirectoryName(file));
                Dictionary<string, object> data = new Dictionary<string, object>();
                data["installDir"] = settings.InstallDir;
                data["desktopShortcut"] = settings.DesktopShortcut;
                data["launchAfterInstall"] = settings.LaunchAfterInstall;
                File.WriteAllText(file, Serializer.Serialize(data));
            }
            catch
            {
                // Настройки — не критичные данные: ошибка записи не должна ронять лаунчер.
            }
        }

        public static InstalledState LoadInstalled(string installRoot)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(installRoot)) return null;
                string file = Path.Combine(installRoot, "current.json");
                if (!File.Exists(file)) return null;
                Dictionary<string, object> data = Serializer.Deserialize<Dictionary<string, object>>(File.ReadAllText(file));
                if (data == null) return null;
                InstalledState state = new InstalledState();
                state.Version = ReadString(data, "version");
                state.AppDir = ReadString(data, "appDir");
                state.ExePath = ReadString(data, "exePath");
                state.InstalledAt = ReadString(data, "installedAt");
                if (string.IsNullOrEmpty(state.Version) || string.IsNullOrEmpty(state.ExePath)) return null;
                if (!File.Exists(state.ExePath)) return null;
                return state;
            }
            catch
            {
                return null;
            }
        }

        public static void SaveInstalled(string installRoot, InstalledState state)
        {
            Directory.CreateDirectory(installRoot);
            Dictionary<string, object> data = new Dictionary<string, object>();
            data["version"] = state.Version;
            data["appDir"] = state.AppDir;
            data["exePath"] = state.ExePath;
            data["installedAt"] = state.InstalledAt;
            string file = Path.Combine(installRoot, "current.json");
            string tmp = file + ".tmp";
            File.WriteAllText(tmp, Serializer.Serialize(data));
            if (File.Exists(file)) File.Delete(file);
            File.Move(tmp, file);
        }

        private static string ReadString(Dictionary<string, object> data, string key)
        {
            object value;
            if (data.TryGetValue(key, out value) && value != null) return Convert.ToString(value);
            return null;
        }
    }
}
