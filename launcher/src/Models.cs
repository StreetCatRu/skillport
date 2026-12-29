using System;

namespace SkillportLauncher
{
    internal sealed class ReleaseAsset
    {
        public string Name;
        public long Size;
        public string DownloadUrl;
    }

    internal sealed class ReleaseInfo
    {
        public string Version;
        public string TagName;
        public string Title;
        public string PageUrl;
        public string PublishedAt;
        public ReleaseAsset Asset;
    }

    internal sealed class LauncherSettings
    {
        public string InstallDir;
        public bool DesktopShortcut = true;
        public bool LaunchAfterInstall = true;
    }

    internal sealed class InstalledState
    {
        public string Version;
        public string AppDir;
        public string ExePath;
        public string InstalledAt;
    }

    internal sealed class TransferProgress
    {
        public long Bytes;
        public long Total;
        public double BytesPerSecond;
    }

    internal sealed class ExtractProgress
    {
        public long Bytes;
        public long Total;
        public int FilesDone;
        public int FilesTotal;
    }
}
