using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;

namespace SkillportLauncher
{
    /// <summary>Палитра, шрифты и небольшие графические помощники лаунчера.</summary>
    internal static class Theme
    {
        public static readonly Color BgTop = Color.FromArgb(7, 10, 17);
        public static readonly Color BgBottom = Color.FromArgb(9, 13, 22);
        public static readonly Color Panel = Color.FromArgb(12, 17, 27);
        public static readonly Color PanelHi = Color.FromArgb(16, 22, 35);
        public static readonly Color Inset = Color.FromArgb(8, 12, 20);
        public static readonly Color Ink = Color.FromArgb(242, 246, 251);
        public static readonly Color InkSoft = Color.FromArgb(176, 190, 208);
        public static readonly Color Muted = Color.FromArgb(126, 142, 164);
        public static readonly Color MutedDeep = Color.FromArgb(92, 106, 126);
        public static readonly Color Lime = Color.FromArgb(199, 245, 109);
        public static readonly Color LimeBright = Color.FromArgb(226, 255, 155);
        public static readonly Color Aqua = Color.FromArgb(96, 226, 208);
        public static readonly Color Iris = Color.FromArgb(164, 148, 255);
        public static readonly Color Amber = Color.FromArgb(255, 196, 107);
        public static readonly Color Red = Color.FromArgb(255, 122, 122);
        public static readonly Color ButtonInk = Color.FromArgb(10, 18, 4);

        private static readonly CultureInfo Ru = CultureInfo.GetCultureInfo("ru-RU");
        private static readonly Dictionary<int, FontFamily> Families = new Dictionary<int, FontFamily>();
        private static readonly Dictionary<string, Font> FontCache = new Dictionary<string, Font>();
        private static readonly List<object> KeepAlive = new List<object>();

        public const int Regular = 400;
        public const int Medium = 500;
        public const int SemiBold = 600;
        public const int Bold = 700;
        public const int ExtraBold = 800;

        public static void LoadFonts(Assembly assembly)
        {
            if (Families.Count > 0) return;
            string[] names = { "Manrope-Regular.ttf", "Manrope-Medium.ttf", "Manrope-SemiBold.ttf", "Manrope-Bold.ttf", "Manrope-ExtraBold.ttf" };
            int[] weights = { Regular, Medium, SemiBold, Bold, ExtraBold };
            for (int i = 0; i < names.Length; i++)
            {
                using (Stream stream = assembly.GetManifestResourceStream(names[i]))
                {
                    if (stream == null) continue;
                    byte[] data = new byte[stream.Length];
                    int offset = 0;
                    while (offset < data.Length)
                    {
                        int read = stream.Read(data, offset, data.Length - offset);
                        if (read <= 0) break;
                        offset += read;
                    }
                    GCHandle handle = GCHandle.Alloc(data, GCHandleType.Pinned);
                    KeepAlive.Add(handle);
                    PrivateFontCollection collection = new PrivateFontCollection();
                    collection.AddMemoryFont(handle.AddrOfPinnedObject(), data.Length);
                    KeepAlive.Add(collection);
                    if (collection.Families.Length > 0) Families[weights[i]] = collection.Families[0];
                }
            }
        }

        public static Font F(int weight, float px)
        {
            string key = weight + ":" + px.ToString(CultureInfo.InvariantCulture);
            Font font;
            if (FontCache.TryGetValue(key, out font)) return font;
            FontFamily family;
            if (Families.TryGetValue(weight, out family))
            {
                font = new Font(family, px, FontStyle.Regular, GraphicsUnit.Pixel);
            }
            else
            {
                font = new Font("Segoe UI", px, weight >= SemiBold ? FontStyle.Bold : FontStyle.Regular, GraphicsUnit.Pixel);
            }
            FontCache[key] = font;
            return font;
        }

        public static Font Mono(float px)
        {
            string key = "mono:" + px.ToString(CultureInfo.InvariantCulture);
            Font font;
            if (FontCache.TryGetValue(key, out font)) return font;
            font = new Font("Consolas", px, FontStyle.Regular, GraphicsUnit.Pixel);
            FontCache[key] = font;
            return font;
        }

        public static Font Glyph(float px)
        {
            string key = "mdl2:" + px.ToString(CultureInfo.InvariantCulture);
            Font font;
            if (FontCache.TryGetValue(key, out font)) return font;
            font = new Font("Segoe MDL2 Assets", px, FontStyle.Regular, GraphicsUnit.Pixel);
            FontCache[key] = font;
            return font;
        }

        public static Color A(Color color, int alpha)
        {
            return Color.FromArgb(Math.Max(0, Math.Min(255, alpha)), color.R, color.G, color.B);
        }

        public static Color Mix(Color a, Color b, float t)
        {
            t = Math.Max(0f, Math.Min(1f, t));
            return Color.FromArgb(
                (int)Math.Round(a.A + (b.A - a.A) * t),
                (int)Math.Round(a.R + (b.R - a.R) * t),
                (int)Math.Round(a.G + (b.G - a.G) * t),
                (int)Math.Round(a.B + (b.B - a.B) * t));
        }

        public static GraphicsPath RoundRect(float x, float y, float w, float h, float radius)
        {
            GraphicsPath path = new GraphicsPath();
            float r = Math.Max(0f, Math.Min(radius, Math.Min(w, h) / 2f));
            if (r <= 0.01f)
            {
                path.AddRectangle(new RectangleF(x, y, w, h));
                return path;
            }
            float d = r * 2f;
            path.AddArc(x, y, d, d, 180, 90);
            path.AddArc(x + w - d, y, d, d, 270, 90);
            path.AddArc(x + w - d, y + h - d, d, d, 0, 90);
            path.AddArc(x, y + h - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }

        public static void FillRound(Graphics g, float x, float y, float w, float h, float radius, Color color)
        {
            using (GraphicsPath path = RoundRect(x, y, w, h, radius))
            using (SolidBrush brush = new SolidBrush(color))
            {
                g.FillPath(brush, path);
            }
        }

        public static void DrawRound(Graphics g, float x, float y, float w, float h, float radius, Color color, float width)
        {
            using (GraphicsPath path = RoundRect(x + width / 2f, y + width / 2f, w - width, h - width, radius))
            using (Pen pen = new Pen(color, width))
            {
                pen.Alignment = PenAlignment.Center;
                g.DrawPath(pen, path);
            }
        }

        public static LinearGradientBrush Linear(RectangleF rect, float angle, Color[] colors, float[] positions)
        {
            LinearGradientBrush brush = new LinearGradientBrush(rect, colors[0], colors[colors.Length - 1], angle);
            if (colors.Length > 2)
            {
                ColorBlend blend = new ColorBlend(colors.Length);
                blend.Colors = colors;
                blend.Positions = positions;
                brush.InterpolationColors = blend;
            }
            return brush;
        }

        public static Bitmap MakeBlob(int size, Color color, int alpha)
        {
            Bitmap bitmap = new Bitmap(size, size, PixelFormat.Format32bppPArgb);
            using (Graphics g = Graphics.FromImage(bitmap))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.Transparent);
                using (GraphicsPath path = new GraphicsPath())
                {
                    path.AddEllipse(1, 1, size - 3, size - 3);
                    using (PathGradientBrush brush = new PathGradientBrush(path))
                    {
                        brush.CenterPoint = new PointF(size / 2f, size / 2f);
                        brush.CenterColor = A(color, alpha);
                        brush.SurroundColors = new Color[] { A(color, 0) };
                        Blend blend = new Blend();
                        blend.Factors = new float[] { 0f, 0.22f, 0.55f, 0.85f, 1f };
                        blend.Positions = new float[] { 0f, 0.3f, 0.55f, 0.8f, 1f };
                        brush.Blend = blend;
                        g.FillEllipse(brush, 1, 1, size - 3, size - 3);
                    }
                }
            }
            return bitmap;
        }

        /* Глифы Segoe MDL2 Assets */
        public const string GlyphDownload = "\uE896";
        public const string GlyphPlay = "\uE768";
        public const string GlyphRefresh = "\uE72C";
        public const string GlyphFolder = "\uE838";
        public const string GlyphCheck = "\uE73E";
        public const string GlyphCancel = "\uE711";
        public const string GlyphError = "\uE783";
        public const string GlyphMinimize = "\uE921";
        public const string GlyphClose = "\uE8BB";
        public const string GlyphExternal = "\uE8A7";
        public const string GlyphUpdate = "\uE777";

        public static string FormatBytes(double bytes)
        {
            if (bytes < 0) bytes = 0;
            if (bytes >= 1024.0 * 1024.0 * 1024.0)
                return (bytes / (1024.0 * 1024.0 * 1024.0)).ToString("0.00", Ru) + " ГБ";
            if (bytes >= 1024.0 * 1024.0)
                return (bytes / (1024.0 * 1024.0)).ToString("0.0", Ru) + " МБ";
            if (bytes >= 1024.0)
                return (bytes / 1024.0).ToString("0", Ru) + " КБ";
            return ((long)Math.Round(bytes)).ToString(Ru) + " Б";
        }

        public static string FormatSpeed(double bytesPerSecond)
        {
            if (bytesPerSecond <= 0) return "";
            return FormatBytes(bytesPerSecond) + "/с";
        }

        public static string FormatEta(double seconds)
        {
            if (seconds <= 0 || double.IsNaN(seconds) || double.IsInfinity(seconds)) return "";
            if (seconds < 1) return "меньше секунды";
            if (seconds < 60) return ((int)Math.Round(seconds)) + " с";
            int total = (int)Math.Round(seconds);
            int minutes = total / 60;
            int secs = total % 60;
            if (minutes >= 60) return (minutes / 60) + " ч " + (minutes % 60) + " мин";
            return minutes + " мин " + (secs < 10 ? "0" : "") + secs + " с";
        }
    }
}
