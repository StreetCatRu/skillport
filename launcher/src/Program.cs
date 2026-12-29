using System;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace SkillportLauncher
{
    internal static class Program
    {
        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        [STAThread]
        private static void Main()
        {
            try { SetProcessDPIAware(); } catch { }
            EnableModernTls();
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Theme.LoadFonts(Assembly.GetExecutingAssembly());
            Application.Run(new LauncherForm());
        }

        /// <summary>
        /// GitHub принимает только TLS 1.2 и выше, а .NET Framework для приложений без app.config
        /// по умолчанию использует TLS 1.0 — из-за этого запросы падали с SecureChannelFailure.
        /// </summary>
        private static void EnableModernTls()
        {
            const SecurityProtocolType tls12 = (SecurityProtocolType)3072;
            const SecurityProtocolType tls13 = (SecurityProtocolType)12288;
            try
            {
                ServicePointManager.SecurityProtocol = tls12 | tls13;
            }
            catch
            {
                try { ServicePointManager.SecurityProtocol = tls12; }
                catch { /* оставляем системные настройки */ }
            }
        }
    }
}
