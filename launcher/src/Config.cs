using System;
using System.IO;

namespace SkillportLauncher
{
    /// <summary>Единая точка настроек лаунчера: ссылки на репозиторий, пути и тестовые переопределения.</summary>
    internal static class Config
    {
        public const string AppName = "Skillport";
        public const string LauncherName = "Skillport Launcher";
        public const string LauncherVersion = "1.0.0";

        public const string DefaultOwner = "StreetCatRu";
        public const string DefaultRepo = "skillport";
        public const string DefaultApiBase = "https://api.github.com";

        public const string ExeName = "Skillport.exe";
        public const string ShortcutName = "Skillport.lnk";
        /// <summary>Имя ассета с свежим лаунчером в GitHub Releases.</summary>
        public const string LauncherAssetName = "Skillport-Launcher.exe";

        private static string _owner;
        private static string _repo;

        private static void ResolveRepo()
        {
            if (_owner != null) return;
            string owner = DefaultOwner;
            string repo = DefaultRepo;

            string overridden = Environment.GetEnvironmentVariable("SKILLPORT_LAUNCHER_REPO");
            if (!string.IsNullOrWhiteSpace(overridden))
            {
                string[] parts = overridden.Trim().Split('/');
                if (parts.Length == 2 && parts[0].Length > 0 && parts[1].Length > 0)
                {
                    owner = parts[0].Trim();
                    repo = parts[1].Trim();
                }
            }
            _owner = owner;
            _repo = repo;
        }

        public static string Owner { get { ResolveRepo(); return _owner; } }
        public static string Repo { get { ResolveRepo(); return _repo; } }

        public static string GitHubUrl { get { return "https://github.com/" + Owner + "/" + Repo; } }
        public static string ReleasesUrl { get { return GitHubUrl + "/releases"; } }
        public static string LatestReleasePageUrl { get { return ReleasesUrl + "/latest"; } }
        public static string IssuesUrl { get { return GitHubUrl + "/issues"; } }

        public static string ApiBase
        {
            get
            {
                string overridden = Environment.GetEnvironmentVariable("SKILLPORT_LAUNCHER_API");
                if (!string.IsNullOrWhiteSpace(overridden)) return overridden.Trim().TrimEnd('/');
                return DefaultApiBase;
            }
        }

        public static string LatestReleaseApiUrl
        {
            get { return ApiBase + "/repos/" + Owner + "/" + Repo + "/releases/latest"; }
        }

        /// <summary>Каталог-песочница для тестов: подменяет и установку, и настройки.</summary>
        public static string HomeOverride
        {
            get
            {
                string value = Environment.GetEnvironmentVariable("SKILLPORT_LAUNCHER_HOME");
                return string.IsNullOrWhiteSpace(value) ? null : Path.GetFullPath(value.Trim());
            }
        }

        public static string DefaultInstallDir
        {
            get
            {
                if (HomeOverride != null) return Path.Combine(HomeOverride, "install");
                return Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Programs",
                    AppName);
            }
        }

        public static string SettingsFile
        {
            get
            {
                if (HomeOverride != null) return Path.Combine(HomeOverride, "config", "settings.json");
                return Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                    LauncherName.Replace(" ", ""),
                    "settings.json");
            }
        }

        public static bool SkipShortcuts
        {
            get { return IsFlag("SKILLPORT_LAUNCHER_NO_SHORTCUTS"); }
        }

        public static bool SkipLaunch
        {
            get { return IsFlag("SKILLPORT_LAUNCHER_NO_LAUNCH"); }
        }

        public static bool SkipSelfUpdate
        {
            get { return IsFlag("SKILLPORT_LAUNCHER_NO_SELF_UPDATE"); }
        }

        /// <summary>Как аргумент --autostart, только через окружение (удобно для тестов и скриптов).</summary>
        public static bool AutoStart
        {
            get { return IsFlag("SKILLPORT_LAUNCHER_AUTOSTART"); }
        }

        private static bool IsFlag(string name)
        {
            string value = Environment.GetEnvironmentVariable(name);
            if (string.IsNullOrEmpty(value)) return false;
            return value == "1" || value.Equals("true", StringComparison.OrdinalIgnoreCase);
        }

        public static string UserAgent
        {
            get { return "SkillportLauncher/" + LauncherVersion + " (+" + GitHubUrl + ")"; }
        }
    }
}
