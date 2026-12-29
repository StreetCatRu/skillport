using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace SkillportLauncher
{
    /// <summary>Главное окно лаунчера. Логика и состояния — в этом файле, отрисовка — в LauncherForm.Paint.cs и LauncherForm.Body.cs.</summary>
    internal sealed partial class LauncherForm : Form
    {
        /* Логический холст 860×600; на HiDPI масштабируется трансформацией. */
        private const float W = 860f;
        private const float H = 600f;
        private const float TitleH = 56f;
        private const float CardX = 318f;
        private const float CardY = 76f;
        private const float CardW = 506f;
        private const float CardH = 480f;
        private const float InnerX = CardX + 24f;
        private const float InnerW = CardW - 48f;
        private const float ButtonY = 482f;
        private const float ButtonH = 52f;

        private enum UiState { Checking, Idle, Downloading, Extracting, Ready, Launching, Error }
        private enum ButtonKind { Accent, Neutral, Disabled }

        private sealed class HitTarget
        {
            public string Id;
            public RectangleF Rect;
            public bool Enabled;
            public bool IsButton;
            public Action Action;
        }

        private sealed class PrimaryDef
        {
            public string Label;
            public string Glyph;
            public ButtonKind Kind;
            public bool Enabled;
            public Action Action;
        }

        private sealed class LinkDef
        {
            public string Id;
            public string Text;
            public bool Right;
            public Action Action;
        }

        /* ----------------------------- Состояние ----------------------------- */

        private UiState _state = UiState.Checking;
        private LauncherSettings _settings;
        private InstalledState _installed;
        private ReleaseInfo _latest;
        private bool _updateAvailable;
        private bool _checkFailed;
        private string _releaseError;
        private string _releaseErrorHint;
        private string _errorTitle;
        private string _errorText;
        private string _errorHint;
        private Action _errorRetry;
        private bool _busy;
        private bool _cancelling;
        private CancellationTokenSource _cts;
        private TransferProgress _transfer = new TransferProgress();
        private ExtractProgress _extract = new ExtractProgress();

        /* ----------------------------- Отрисовка ----------------------------- */

        private float _scale = 1f;
        private float _time;
        private readonly Stopwatch _clock = Stopwatch.StartNew();
        private System.Windows.Forms.Timer _timer;
        private Bitmap _baseBitmap;
        private Bitmap _blobLime;
        private Bitmap _blobAqua;
        private Bitmap _blobIris;
        private readonly List<HitTarget> _hits = new List<HitTarget>();
        private string _hoverId;
        private string _pressedId;
        private Action _pressedAction;

        /* --------------------------- Win32 / DWM ----------------------------- */

        [DllImport("user32.dll")]
        private static extern bool ReleaseCapture();

        [DllImport("user32.dll")]
        private static extern IntPtr SendMessage(IntPtr hWnd, int msg, int wParam, int lParam);

        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams cp = base.CreateParams;
                cp.ClassStyle |= 0x20000; /* CS_DROPSHADOW */
                return cp;
            }
        }

        public LauncherForm()
        {
            LauncherUpdater.CleanupLeftovers();
            _settings = Storage.LoadSettings();
            _installed = Storage.LoadInstalled(_settings.InstallDir);
            _state = _installed != null ? UiState.Ready : UiState.Checking;

            _scale = DetectScale();
            AutoScaleMode = AutoScaleMode.None;
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.CenterScreen;
            ShowInTaskbar = true;
            KeyPreview = true;
            DoubleBuffered = true;
            SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.UserPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.ResizeRedraw, true);
            Text = Config.AppName + " Launcher";
            BackColor = Theme.BgTop;
            ClientSize = new Size((int)Math.Round(W * _scale), (int)Math.Round(H * _scale));
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            BuildBitmaps();

            _timer = new System.Windows.Forms.Timer();
            _timer.Interval = 33;
            _timer.Tick += OnTick;
            _timer.Start();
        }

        private static float DetectScale()
        {
            try
            {
                using (Graphics g = Graphics.FromHwnd(IntPtr.Zero))
                {
                    float scale = g.DpiX / 96f;
                    if (scale < 1f) scale = 1f;
                    if (scale > 4f) scale = 4f;
                    return scale;
                }
            }
            catch
            {
                return 1f;
            }
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            try
            {
                int dark = 1;
                DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)); /* DWMWA_USE_IMMERSIVE_DARK_MODE */
                if (Environment.OSVersion.Version.Build >= 22000)
                {
                    int round = 2; /* DWMWCP_ROUND */
                    DwmSetWindowAttribute(Handle, 33, ref round, sizeof(int));
                }
                else
                {
                    using (GraphicsPath path = Theme.RoundRect(0, 0, ClientSize.Width, ClientSize.Height, 20f * _scale))
                    {
                        Region = new Region(path);
                    }
                }
            }
            catch { }
        }

        protected override void OnShown(EventArgs e)
        {
            base.OnShown(e);
            /* Так обновлённый лаунчер, перезапущенный после самообновления,
               сразу запускает установленное приложение, не показывая лишний шаг. */
            if ((Config.AutoStart || HasAutoStartArg()) && _installed != null && !Config.SkipLaunch)
            {
                LaunchAndClose();
                return;
            }
            StartCheck();
        }

        private static bool HasAutoStartArg()
        {
            try
            {
                string[] args = Environment.GetCommandLineArgs();
                for (int i = 1; i < args.Length; i++)
                {
                    if (string.Equals(args[i], "--autostart", StringComparison.OrdinalIgnoreCase)) return true;
                }
            }
            catch { }
            return false;
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            _timer.Stop();
            if (_cts != null)
            {
                try { _cts.Cancel(); } catch { }
            }
            base.OnFormClosing(e);
        }

        protected override void OnFormClosed(FormClosedEventArgs e)
        {
            if (_baseBitmap != null) _baseBitmap.Dispose();
            if (_blobLime != null) _blobLime.Dispose();
            if (_blobAqua != null) _blobAqua.Dispose();
            if (_blobIris != null) _blobIris.Dispose();
            base.OnFormClosed(e);
        }

        private void OnTick(object sender, EventArgs e)
        {
            _time = (float)_clock.Elapsed.TotalSeconds;
            if (!Visible || WindowState == FormWindowState.Minimized) return;
            Invalidate();
        }

        /* ---------------------------- Состояния ------------------------------ */

        private void StartCheck()
        {
            CheckForUpdatesAsync();
        }

        private void BeginCheck()
        {
            CheckForUpdatesAsync();
        }

        private void BeginInstall()
        {
            InstallAsync();
        }

        private async Task CheckForUpdatesAsync()
        {
            if (_busy) return;
            if (_cts != null)
            {
                try { _cts.Cancel(); } catch { }
            }

            _state = UiState.Checking;
            _checkFailed = false;
            _updateAvailable = false;
            _releaseError = null;
            _releaseErrorHint = null;
            Invalidate();

            CancellationTokenSource cts = new CancellationTokenSource();
            _cts = cts;
            try
            {
                ReleaseInfo release = await Task.Run<ReleaseInfo>(delegate { return GitHubClient.FetchLatestRelease(cts.Token); });
                if (IsDisposed || cts.IsCancellationRequested) return;
                _latest = release;
                EvaluateReadyState();
            }
            catch (OperationCanceledException)
            {
                /* Проверку отменили или заменили новой. */
            }
            catch (LauncherException ex)
            {
                if (IsDisposed || cts.IsCancellationRequested) return;
                HandleCheckFailure(ex.Message, ex.Hint);
            }
            catch (Exception ex)
            {
                if (IsDisposed || cts.IsCancellationRequested) return;
                HandleCheckFailure("Не удалось проверить обновления.", ex.Message);
            }
            finally
            {
                if (ReferenceEquals(_cts, cts)) _cts = null;
                cts.Dispose();
            }
        }

        private void HandleCheckFailure(string message, string hint)
        {
            _latest = null;
            _updateAvailable = false;
            _installed = Storage.LoadInstalled(_settings.InstallDir);
            if (_installed != null)
            {
                _checkFailed = true;
                _releaseError = message;
                _releaseErrorHint = hint;
                _state = UiState.Ready;
            }
            else
            {
                _errorTitle = "Не удалось проверить обновления";
                _errorText = message;
                _errorHint = hint;
                _errorRetry = BeginCheck;
                _state = UiState.Error;
            }
            Invalidate();
        }

        private void EvaluateReadyState()
        {
            _installed = Storage.LoadInstalled(_settings.InstallDir);
            _checkFailed = false;
            if (_installed == null)
            {
                _state = UiState.Idle;
                _updateAvailable = false;
            }
            else
            {
                _state = UiState.Ready;
                _updateAvailable = _latest != null && AppInstaller.CompareVersions(_latest.Version, _installed.Version) > 0;
            }
            Invalidate();
        }

        private void CancelCurrent()
        {
            if (!_busy || _cancelling) return;
            _cancelling = true;
            Invalidate();
            if (_cts != null)
            {
                try { _cts.Cancel(); } catch { }
            }
        }

        private async Task InstallAsync()
        {
            if (_busy) return;
            if (_latest == null || _latest.Asset == null)
            {
                _errorTitle = "Не удалось установить Skillport";
                _errorText = "Нет данных о релизе для установки.";
                _errorHint = "Проверьте соединение с интернетом и повторите проверку обновлений.";
                _errorRetry = BeginCheck;
                _state = UiState.Error;
                Invalidate();
                return;
            }

            CancellationTokenSource cts = new CancellationTokenSource();
            _cts = cts;
            _busy = true;
            _cancelling = false;
            _transfer = new TransferProgress();
            _extract = new ExtractProgress();
            _state = UiState.Downloading;
            Invalidate();

            ReleaseAsset asset = _latest.Asset;
            string version = _latest.Version;
            string zipPath = Path.Combine(_settings.InstallDir, "downloads", asset.Name);
            string targetDir = Path.Combine(_settings.InstallDir, "app", version);
            bool committed = false;

            try
            {
                string downloadsDir = Path.GetDirectoryName(zipPath);
                if (!string.IsNullOrEmpty(downloadsDir)) Directory.CreateDirectory(downloadsDir);
                if (File.Exists(zipPath)) File.Delete(zipPath);

                IProgress<TransferProgress> transferProgress = new Progress<TransferProgress>(OnTransferProgress);
                await Task.Run(delegate { GitHubClient.DownloadFile(asset.DownloadUrl, zipPath, asset.Size, transferProgress, cts.Token); }, cts.Token);
                if (IsDisposed || cts.IsCancellationRequested) throw new OperationCanceledException(cts.Token);

                _state = UiState.Extracting;
                _extract = new ExtractProgress();
                Invalidate();
                IProgress<ExtractProgress> extractProgress = new Progress<ExtractProgress>(OnExtractProgress);
                await Task.Run(delegate { AppInstaller.ExtractZip(zipPath, targetDir, extractProgress, cts.Token); }, cts.Token);
                if (IsDisposed || cts.IsCancellationRequested) throw new OperationCanceledException(cts.Token);

                string exePath = AppInstaller.LocateExe(targetDir);
                if (exePath == null) throw new LauncherException("В установленных файлах не найден Skillport.exe.", null);

                InstalledState state = new InstalledState();
                state.Version = version;
                state.AppDir = targetDir;
                state.ExePath = exePath;
                state.InstalledAt = DateTime.UtcNow.ToString("o");
                Storage.SaveInstalled(_settings.InstallDir, state);
                committed = true;

                AppInstaller.CleanupOldVersions(_settings.InstallDir, targetDir);
                AppInstaller.CreateShortcuts(state, _settings);

                _installed = state;
                _updateAvailable = false;
                _checkFailed = false;
                _busy = false;
                _cancelling = false;
                _state = UiState.Ready;
                Invalidate();

                if (_settings.LaunchAfterInstall && !Config.SkipLaunch)
                {
                    await Task.Delay(650);
                    if (!IsDisposed) LaunchAndClose();
                }
            }
            catch (OperationCanceledException)
            {
                if (IsDisposed) return;
                if (!committed) CleanupPartial(zipPath, targetDir);
                _busy = false;
                _cancelling = false;
                _installed = Storage.LoadInstalled(_settings.InstallDir);
                _state = _installed != null ? UiState.Ready : UiState.Idle;
                _updateAvailable = false;
                Invalidate();
            }
            catch (UnauthorizedAccessException ex)
            {
                if (!committed) CleanupPartial(zipPath, targetDir);
                FailInstall("Нет доступа к папке установки.", "Выберите другую папку или запустите лаунчер от имени администратора. (" + ex.Message + ")");
            }
            catch (LauncherException ex)
            {
                if (!committed) CleanupPartial(zipPath, targetDir);
                FailInstall(ex.Message, ex.Hint);
            }
            catch (IOException ex)
            {
                if (!committed) CleanupPartial(zipPath, targetDir);
                FailInstall("Не удалось записать файлы Skillport.", "Проверьте свободное место на диске и права на папку установки. (" + ex.Message + ")");
            }
            catch (Exception ex)
            {
                if (!committed) CleanupPartial(zipPath, targetDir);
                FailInstall("Не удалось установить Skillport.", ex.Message);
            }
            finally
            {
                if (ReferenceEquals(_cts, cts)) _cts = null;
                cts.Dispose();
            }
        }

        private void FailInstall(string message, string hint)
        {
            _busy = false;
            _cancelling = false;
            _errorTitle = "Не удалось установить Skillport";
            _errorText = message;
            _errorHint = hint;
            _errorRetry = BeginInstall;
            _state = UiState.Error;
            Invalidate();
        }

        private static void CleanupPartial(string zipPath, string targetDir)
        {
            try { if (File.Exists(zipPath)) File.Delete(zipPath); } catch { }
            try { if (Directory.Exists(targetDir)) Directory.Delete(targetDir, true); } catch { }
        }

        private void OnTransferProgress(TransferProgress progress)
        {
            if (IsDisposed) return;
            _transfer = progress;
            Invalidate();
        }

        private void OnExtractProgress(ExtractProgress progress)
        {
            if (IsDisposed) return;
            _extract = progress;
            Invalidate();
        }

        private async void LaunchAndClose()
        {
            if (_installed == null || _state == UiState.Launching) return;
            _state = UiState.Launching;
            Invalidate();
            try
            {
                /* Если в релизе есть лаунчер новее — сначала обновляем себя и
                   перезапускаемся; новый экземпляр запустит приложение сам. */
                if (await TrySelfUpdateAsync())
                {
                    if (!IsDisposed) Close();
                    return;
                }
                AppInstaller.Launch(_installed);
                await Task.Delay(900);
                if (!IsDisposed) Close();
            }
            catch (LauncherException ex)
            {
                ShowLaunchError(ex.Message, ex.Hint);
            }
            catch (Exception ex)
            {
                ShowLaunchError("Не удалось запустить Skillport.", ex.Message);
            }
        }

        /// <summary>
        /// Тихо обновляет exe лаунчера из последнего релиза. Возвращает true, если
        /// новая версия подменена и запущена (текущему экземпляру остаётся закрыться).
        /// Любая ошибка — не повод мешать запуску приложения: просто продолжаем.
        /// </summary>
        private async Task<bool> TrySelfUpdateAsync()
        {
            if (Config.SkipSelfUpdate) return false;
            ReleaseInfo release = _latest;
            if (!LauncherUpdater.HasUpdate(release)) return false;
            ReleaseAsset asset = release.LauncherAsset;
            try
            {
                bool applied = await Task.Run(delegate
                {
                    string staged = LauncherUpdater.Download(asset.DownloadUrl, asset.Size, CancellationToken.None);
                    if (staged == null) return false;
                    return LauncherUpdater.Apply(staged);
                });
                if (!applied) return false;
                return LauncherUpdater.StartUpdated();
            }
            catch
            {
                return false;
            }
        }

        private void ShowLaunchError(string message, string hint)
        {
            if (IsDisposed) return;
            _busy = false;
            _errorTitle = "Не удалось запустить Skillport";
            _errorText = message;
            _errorHint = hint;
            _errorRetry = delegate { LaunchAndClose(); };
            _state = UiState.Error;
            Invalidate();
        }

        /* --------------------------- Действия UI ----------------------------- */

        private void PrimaryAction()
        {
            PrimaryDef def = GetPrimary();
            if (def.Enabled && def.Action != null) def.Action();
        }

        private void ChangeInstallDir()
        {
            if (_busy) return;
            using (FolderBrowserDialog dialog = new FolderBrowserDialog())
            {
                dialog.Description = "Куда установить Skillport (лаунчер создаст здесь папки app и downloads)";
                dialog.ShowNewFolderButton = true;
                dialog.SelectedPath = System.IO.Directory.Exists(_settings.InstallDir) ? _settings.InstallDir : Config.DefaultInstallDir;
                if (dialog.ShowDialog(this) != DialogResult.OK) return;
                string chosen = dialog.SelectedPath;
                if (string.IsNullOrWhiteSpace(chosen)) return;
                try { chosen = Path.GetFullPath(chosen); } catch { return; }
                string root = Path.GetPathRoot(chosen);
                string windows = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
                if (string.Equals(chosen.TrimEnd('\\'), (root ?? string.Empty).TrimEnd('\\'), StringComparison.OrdinalIgnoreCase) ||
                    chosen.StartsWith(windows, StringComparison.OrdinalIgnoreCase))
                {
                    MessageBox.Show(this, "Нельзя устанавливать Skillport в корень диска или в папку Windows. Выберите другую папку.", "Skillport Launcher", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return;
                }
                if (string.Equals(chosen, _settings.InstallDir, StringComparison.OrdinalIgnoreCase)) return;

                _settings.InstallDir = chosen;
                Storage.SaveSettings(_settings);
                _installed = Storage.LoadInstalled(_settings.InstallDir);
                _checkFailed = false;
                if (_installed != null)
                {
                    _state = UiState.Ready;
                    _updateAvailable = _latest != null && AppInstaller.CompareVersions(_latest.Version, _installed.Version) > 0;
                }
                else
                {
                    _updateAvailable = false;
                    _checkFailed = false;
                    if (_latest != null)
                    {
                        _state = UiState.Idle;
                        Invalidate();
                    }
                    else
                    {
                        CheckForUpdatesAsync();
                    }
                }
                Invalidate();
            }
        }

        private void ToggleDesktopShortcut()
        {
            if (_busy) return;
            _settings.DesktopShortcut = !_settings.DesktopShortcut;
            Storage.SaveSettings(_settings);
            if (_installed != null)
            {
                if (_settings.DesktopShortcut) AppInstaller.CreateShortcuts(_installed, _settings);
                else AppInstaller.RemoveDesktopShortcut();
            }
            Invalidate();
        }

        private void ToggleLaunchAfterInstall()
        {
            if (_busy) return;
            _settings.LaunchAfterInstall = !_settings.LaunchAfterInstall;
            Storage.SaveSettings(_settings);
            Invalidate();
        }

        private void OpenInstalledFolder()
        {
            AppInstaller.OpenFolder(_installed, _settings.InstallDir);
        }

        /* ------------------------ Мышь и клавиатура -------------------------- */

        private RectangleF ButtonRect
        {
            get { return new RectangleF(InnerX, ButtonY, InnerW, ButtonH); }
        }

        private PointF ToLogicalPoint(Point p)
        {
            return new PointF(p.X / _scale, p.Y / _scale);
        }

        private HitTarget HitAt(PointF logical)
        {
            for (int i = _hits.Count - 1; i >= 0; i--)
            {
                HitTarget hit = _hits[i];
                if (hit.Enabled && hit.Rect.Contains(logical)) return hit;
            }
            return null;
        }

        protected override void OnMouseMove(MouseEventArgs e)
        {
            base.OnMouseMove(e);
            PointF logical = ToLogicalPoint(e.Location);
            HitTarget hit = HitAt(logical);
            string id = hit != null ? hit.Id : null;
            if (id != _hoverId)
            {
                _hoverId = id;
                Cursor = hit != null ? Cursors.Hand : Cursors.Default;
                Invalidate();
            }
        }

        protected override void OnMouseLeave(EventArgs e)
        {
            base.OnMouseLeave(e);
            if (_hoverId != null)
            {
                _hoverId = null;
                Cursor = Cursors.Default;
                Invalidate();
            }
        }

        protected override void OnMouseDown(MouseEventArgs e)
        {
            base.OnMouseDown(e);
            if (e.Button != MouseButtons.Left) return;
            PointF logical = ToLogicalPoint(e.Location);
            HitTarget hit = HitAt(logical);
            if (hit != null)
            {
                if (hit.IsButton)
                {
                    _pressedId = hit.Id;
                    _pressedAction = hit.Action;
                    Invalidate();
                }
                else if (hit.Action != null)
                {
                    hit.Action();
                }
                return;
            }
            if (logical.Y < TitleH)
            {
                ReleaseCapture();
                SendMessage(Handle, 0xA1, 0x2, 0); /* WM_NCLBUTTONDOWN, HTCAPTION */
            }
        }

        protected override void OnMouseUp(MouseEventArgs e)
        {
            base.OnMouseUp(e);
            if (_pressedId == null) return;
            string id = _pressedId;
            Action action = _pressedAction;
            _pressedId = null;
            _pressedAction = null;
            HitTarget over = HitAt(ToLogicalPoint(e.Location));
            Invalidate();
            if (over != null && over.Id == id && over.Enabled && action != null) action();
        }

        protected override void OnKeyDown(KeyEventArgs e)
        {
            base.OnKeyDown(e);
            if (e.KeyCode == Keys.Enter)
            {
                PrimaryAction();
                e.Handled = true;
            }
            else if (e.KeyCode == Keys.Escape)
            {
                if (_busy) CancelCurrent();
                e.Handled = true;
            }
        }

        private void AddHit(string id, float x, float y, float w, float h, bool enabled, Action action, bool isButton)
        {
            HitTarget hit = new HitTarget();
            hit.Id = id;
            hit.Rect = new RectangleF(x, y, w, h);
            hit.Enabled = enabled;
            hit.Action = action;
            hit.IsButton = isButton;
            _hits.Add(hit);
        }

        private void AddHit(string id, float x, float y, float w, float h, bool enabled, Action action)
        {
            AddHit(id, x, y, w, h, enabled, action, false);
        }
    }
}
