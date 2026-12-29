using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Windows.Forms;

namespace SkillportLauncher
{
    internal sealed partial class LauncherForm
    {
        /* ------------------------- Текстовые форматы ------------------------- */

        /* Однострочные форматы строятся на GenericTypographic: метрики DrawString
           тогда совпадают с MeasureW, и текст не обрезается «…» раньше времени. */
        private static StringFormat CreateLineFormat(StringAlignment align, bool trim)
        {
            StringFormat format = new StringFormat(StringFormat.GenericTypographic);
            format.Alignment = align;
            format.LineAlignment = StringAlignment.Center;
            format.Trimming = trim ? StringTrimming.EllipsisCharacter : StringTrimming.None;
            format.FormatFlags = StringFormatFlags.NoWrap;
            return format;
        }

        private static readonly StringFormat SfLeft = CreateLineFormat(StringAlignment.Near, true);

        private static readonly StringFormat SfCenter = CreateLineFormat(StringAlignment.Center, true);

        private static readonly StringFormat SfRight = CreateLineFormat(StringAlignment.Far, true);

        private static readonly StringFormat SfLeftPlain = CreateLineFormat(StringAlignment.Near, false);

        private static readonly StringFormat SfWrap = new StringFormat()
        {
            Alignment = StringAlignment.Near,
            LineAlignment = StringAlignment.Near,
            Trimming = StringTrimming.None
        };

        private static readonly StringFormat SfWrapCenter = new StringFormat()
        {
            Alignment = StringAlignment.Center,
            LineAlignment = StringAlignment.Near,
            Trimming = StringTrimming.None
        };

        private static readonly Bitmap MeasureBitmap = new Bitmap(1, 1);
        private static readonly Graphics MeasureGraphics = Graphics.FromImage(MeasureBitmap);

        private static float MeasureW(string text, Font font)
        {
            if (string.IsNullOrEmpty(text)) return 0f;
            return MeasureGraphics.MeasureString(text, font, 100000, StringFormat.GenericTypographic).Width;
        }

        /* --------------------------- Базовые слои ---------------------------- */

        private void BuildBitmaps()
        {
            int w = Math.Max(1, ClientSize.Width);
            int h = Math.Max(1, ClientSize.Height);
            Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppPArgb);
            using (Graphics g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (LinearGradientBrush bg = new LinearGradientBrush(new Rectangle(0, 0, w, h), Theme.BgTop, Theme.BgBottom, 90f))
                {
                    g.FillRectangle(bg, 0, 0, w, h);
                }
                float step = 26f * _scale;
                float r = 1.05f * _scale;
                using (SolidBrush dot = new SolidBrush(Color.FromArgb(17, 255, 255, 255)))
                {
                    for (float y = 13f * _scale; y < h; y += step)
                    {
                        for (float x = 13f * _scale; x < w; x += step)
                        {
                            g.FillEllipse(dot, x - r, y - r, r * 2f, r * 2f);
                        }
                    }
                }
            }
            _baseBitmap = bmp;
            _blobLime = Theme.MakeBlob(600, Theme.Lime, 42);
            _blobAqua = Theme.MakeBlob(600, Theme.Aqua, 34);
            _blobIris = Theme.MakeBlob(600, Theme.Iris, 36);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            Graphics g = e.Graphics;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.CompositingQuality = CompositingQuality.HighQuality;

            if (_baseBitmap != null) g.DrawImageUnscaled(_baseBitmap, 0, 0);

            GraphicsState state = g.Save();
            g.ScaleTransform(_scale, _scale);
            _hits.Clear();
            DrawBackgroundBlobs(g);
            DrawLeft(g);
            DrawCard(g);
            DrawTitlebar(g);
            DrawFooter(g);
            g.Restore(state);
        }

        private void DrawBackgroundBlobs(Graphics g)
        {
            float t = _time;
            float lx = -140f + (float)Math.Sin(t * 0.11) * 22f;
            float ly = -200f + (float)Math.Cos(t * 0.09) * 16f;
            g.DrawImage(_blobLime, new RectangleF(lx, ly, 600f, 600f));

            float ax = 470f + (float)Math.Sin(t * 0.08 + 1.3) * 26f;
            float ay = 290f + (float)Math.Cos(t * 0.1 + 0.5) * 20f;
            g.DrawImage(_blobAqua, new RectangleF(ax, ay, 600f, 600f));

            float ix = -220f + (float)Math.Cos(t * 0.07) * 18f;
            float iy = 260f + (float)Math.Sin(t * 0.09 + 2.1) * 22f;
            g.DrawImage(_blobIris, new RectangleF(ix, iy, 560f, 560f));
        }

        /* ----------------------------- Помощники ----------------------------- */

        private static void Txt(Graphics g, string text, Font font, Color color, float x, float y, float w, float h, StringFormat format)
        {
            if (string.IsNullOrEmpty(text)) return;
            using (SolidBrush brush = new SolidBrush(color))
            {
                g.DrawString(text, font, brush, new RectangleF(x, y, w, h), format);
            }
        }

        private static void TxtWrap(Graphics g, string text, Font font, Color color, float x, float y, float w, float h, StringFormat format)
        {
            if (string.IsNullOrEmpty(text)) return;
            using (SolidBrush brush = new SolidBrush(color))
            {
                g.DrawString(text, font, brush, new RectangleF(x, y, w, h), format);
            }
        }

        private static float TrackedWidth(string text, Font font, float tracking)
        {
            if (string.IsNullOrEmpty(text)) return 0f;
            float total = 0f;
            for (int i = 0; i < text.Length; i++) total += MeasureW(text[i].ToString(), font);
            total += tracking * Math.Max(0, text.Length - 1);
            return total;
        }

        private static void Tracked(Graphics g, string text, Font font, Color color, float x, float y, float w, float h, float tracking, StringAlignment align)
        {
            if (string.IsNullOrEmpty(text)) return;
            float total = TrackedWidth(text, font, tracking);
            float cx = x;
            if (align == StringAlignment.Center) cx = x + (w - total) / 2f;
            else if (align == StringAlignment.Far) cx = x + w - total;
            using (SolidBrush brush = new SolidBrush(color))
            {
                for (int i = 0; i < text.Length; i++)
                {
                    string ch = text[i].ToString();
                    float cw = MeasureW(ch, font);
                    g.DrawString(ch, font, brush, new RectangleF(cx - 1f, y, cw + 4f, h), SfLeft);
                    cx += cw + tracking;
                }
            }
        }

        /// <summary>Сокращает длинный путь, сохраняя начало (диск) и хвост (папки), с многоточием посередине.</summary>
        private static string ShortenPath(string path, Font font, float maxWidth)
        {
            if (string.IsNullOrEmpty(path)) return string.Empty;
            if (MeasureW(path, font) <= maxWidth) return path;
            string root = Path.GetPathRoot(path) ?? string.Empty;
            string rest = path.Substring(root.Length);
            string[] parts = rest.Split(new char[] { '\\', '/' }, StringSplitOptions.RemoveEmptyEntries);
            for (int skip = 1; skip < parts.Length; skip++)
            {
                string candidate = root + "…\\" + string.Join("\\", parts, skip, parts.Length - skip);
                if (MeasureW(candidate, font) <= maxWidth) return candidate;
            }
            string tail = parts.Length > 0 ? parts[parts.Length - 1] : path;
            return "…\\" + tail;
        }

        private static string FitEnd(string text, Font font, float maxWidth)
        {
            if (string.IsNullOrEmpty(text)) return string.Empty;
            if (MeasureW(text, font) <= maxWidth) return text;
            string value = text;
            while (value.Length > 1 && MeasureW(value + "…", font) > maxWidth) value = value.Substring(0, value.Length - 1);
            return value.TrimEnd() + "…";
        }

        /* ------------------------------- Лого -------------------------------- */

        private static GraphicsPath BuildLogoPath()
        {
            GraphicsPath path = new GraphicsPath();
            path.AddLine(41.5f, 17f, 28.5f, 17f);
            path.AddArc(21f, 17f, 15f, 15f, 270f, -180f);
            path.AddLine(28.5f, 32f, 35.5f, 32f);
            path.AddArc(28f, 32f, 15f, 15f, 270f, 180f);
            path.AddLine(35.5f, 47f, 22.5f, 47f);
            return path;
        }

        private static void DrawLogo(Graphics g, float x, float y, float size)
        {
            RectangleF rect = new RectangleF(x, y, size, size);
            float radius = size * 0.27f;
            using (GraphicsPath tile = Theme.RoundRect(x, y, size, size, radius))
            {
                using (LinearGradientBrush gradient = Theme.Linear(rect, 55f,
                    new Color[] { Color.FromArgb(218, 253, 146), Color.FromArgb(173, 242, 112), Color.FromArgb(96, 226, 208) },
                    new float[] { 0f, 0.55f, 1f }))
                {
                    g.FillPath(gradient, tile);
                }
                /* Мягкий блик в верхней части плитки */
                GraphicsState inner = g.Save();
                g.SetClip(tile, CombineMode.Intersect);
                using (LinearGradientBrush shine = new LinearGradientBrush(new RectangleF(x, y, size, size * 0.55f), Color.FromArgb(70, 255, 255, 255), Color.FromArgb(0, 255, 255, 255), 90f))
                {
                    g.FillRectangle(shine, x, y, size, size * 0.55f);
                }
                g.Restore(inner);
            }

            GraphicsState state = g.Save();
            g.TranslateTransform(x, y);
            g.ScaleTransform(size / 64f, size / 64f);
            using (GraphicsPath sPath = BuildLogoPath())
            using (Pen pen = new Pen(Color.FromArgb(10, 16, 24), 6.3f))
            {
                pen.StartCap = LineCap.Round;
                pen.EndCap = LineCap.Round;
                pen.LineJoin = LineJoin.Round;
                g.DrawPath(pen, sPath);
            }
            g.Restore(state);
        }

        private static void DrawSpinner(Graphics g, float cx, float cy, float radius, float thickness, Color color, float time)
        {
            using (Pen track = new Pen(Color.FromArgb(26, 255, 255, 255), thickness))
            {
                g.DrawEllipse(track, cx - radius, cy - radius, radius * 2f, radius * 2f);
            }
            float start = (time * 290f) % 360f;
            using (Pen arc = new Pen(color, thickness))
            {
                arc.StartCap = LineCap.Round;
                arc.EndCap = LineCap.Round;
                g.DrawArc(arc, cx - radius, cy - radius, radius * 2f, radius * 2f, start, 96f);
            }
        }

        /* ---------------------------- Тайтлбар ------------------------------- */

        private void DrawTitlebar(Graphics g)
        {
            DrawLogo(g, 28f, 15f, 26f);

            Font wordFont = Theme.F(Theme.ExtraBold, 12.2f);
            Tracked(g, "SKILLPORT", wordFont, Theme.Ink, 63f, 0f, 120f, TitleH, 1.5f, StringAlignment.Near);
            float wordWidth = TrackedWidth("SKILLPORT", wordFont, 1.5f);

            float badgeX = 63f + wordWidth + 11f;
            Theme.FillRound(g, badgeX, 17.5f, 70f, 21f, 6f, Theme.A(Theme.Lime, 24));
            Theme.DrawRound(g, badgeX, 17.5f, 70f, 21f, 6f, Theme.A(Theme.Lime, 56), 1f);
            Tracked(g, "ЛАУНЧЕР", Theme.F(Theme.Bold, 8.6f), Theme.Lime, badgeX, 17.5f, 70f, 21f, 1.0f, StringAlignment.Center);

            /* Кнопка GitHub */
            float ghW = 88f, ghH = 30f, ghX = 672f, ghY = 13f;
            bool ghHover = _hoverId == "tb-github";
            Theme.FillRound(g, ghX, ghY, ghW, ghH, 10f, Color.FromArgb(ghHover ? 24 : 11, 255, 255, 255));
            Theme.DrawRound(g, ghX, ghY, ghW, ghH, 10f, Color.FromArgb(ghHover ? 54 : 24, 255, 255, 255), 1f);
            Color ghColor = ghHover ? Theme.Ink : Theme.InkSoft;
            Txt(g, "GitHub", Theme.F(Theme.SemiBold, 11.4f), ghColor, ghX + 14f, ghY, 46f, ghH, SfLeft);
            Txt(g, Theme.GlyphExternal, Theme.Glyph(10f), ghColor, ghX + ghW - 26f, ghY, 16f, ghH, SfCenter);
            AddHit("tb-github", ghX, ghY, ghW, ghH, true, delegate { AppInstaller.OpenUrl(Config.GitHubUrl); });

            /* Свернуть */
            float minX = 770f, minY = 12f, winS = 32f;
            bool minHover = _hoverId == "tb-min";
            if (minHover) Theme.FillRound(g, minX, minY, winS, winS, 9f, Color.FromArgb(24, 255, 255, 255));
            Txt(g, Theme.GlyphMinimize, Theme.Glyph(9.5f), minHover ? Theme.Ink : Theme.InkSoft, minX, minY, winS, winS, SfCenter);
            AddHit("tb-min", minX, minY, winS, winS, true, delegate { WindowState = FormWindowState.Minimized; });

            /* Закрыть */
            float closeX = 808f;
            bool closeHover = _hoverId == "tb-close";
            if (closeHover) Theme.FillRound(g, closeX, minY, winS, winS, 9f, Color.FromArgb(226, 78, 86));
            Txt(g, Theme.GlyphClose, Theme.Glyph(9.5f), closeHover ? Color.White : Theme.InkSoft, closeX, minY, winS, winS, SfCenter);
            AddHit("tb-close", closeX, minY, winS, winS, true, delegate { Close(); });
        }

        /* --------------------------- Левая колонка --------------------------- */

        private static readonly string[][] FeatureRows = new string[][]
        {
            new string[] { "Навыки, MCP и плагины", "Один каталог для всех ИИ-агентов" },
            new string[] { "Девять агентов на выбор", "OpenCode, Claude Code, Cursor и другие" },
            new string[] { "Установка в один клик", "Скачали, распаковали — и можно работать" }
        };

        private void DrawLeft(Graphics g)
        {
            DrawLogo(g, 36f, 96f, 84f);

            /* Живые искры вокруг логотипа */
            float pulse = (float)Math.Sin(_time * 1.5f);
            using (SolidBrush b = new SolidBrush(Theme.A(Theme.Lime, 190)))
                g.FillEllipse(b, 148f - 2.5f - pulse * 0.5f, 108f - 2.5f - pulse * 0.5f, 5f + pulse, 5f + pulse);
            using (SolidBrush b = new SolidBrush(Theme.A(Theme.Aqua, 165)))
                g.FillEllipse(b, 167f - 1.8f, 128f - 1.8f, 3.6f, 3.6f);
            using (SolidBrush b = new SolidBrush(Theme.A(Theme.Iris, 160)))
                g.FillEllipse(b, 142f - 1.6f, 187f - 1.6f, 3.2f, 3.2f);

            Txt(g, "Skillport", Theme.F(Theme.ExtraBold, 38f), Theme.Ink, 36f, 194f, 260f, 50f, SfLeft);
            TxtWrap(g, "Настольный каталог навыков, MCP-серверов и плагинов для ИИ-агентов.", Theme.F(Theme.Regular, 12.9f), Theme.InkSoft, 36f, 248f, 244f, 62f, SfWrap);

            Color[] dotColors = new Color[] { Theme.Lime, Theme.Aqua, Theme.Iris };
            float rowY = 328f;
            for (int i = 0; i < FeatureRows.Length; i++)
            {
                Color tone = dotColors[i];
                float cx = 36f + 9f, cy = rowY + 9f;
                using (SolidBrush halo = new SolidBrush(Theme.A(tone, 34))) g.FillEllipse(halo, cx - 9f, cy - 9f, 18f, 18f);
                using (SolidBrush dot = new SolidBrush(tone)) g.FillEllipse(dot, cx - 3.3f, cy - 3.3f, 6.6f, 6.6f);
                Txt(g, FeatureRows[i][0], Theme.F(Theme.SemiBold, 12.3f), Color.FromArgb(226, 234, 244), 36f + 30f, rowY, 246f, 18f, SfLeft);
                Txt(g, FeatureRows[i][1], Theme.F(Theme.Regular, 11f), Theme.Muted, 36f + 30f, rowY + 17f, 246f, 16f, SfLeft);
                rowY += 42f;
            }

            /* Карточка-ссылка на GitHub */
            float gx = 36f, gy = 494f, gw = 238f, gh = 44f;
            bool ghHover = _hoverId == "left-github";
            Theme.FillRound(g, gx, gy, gw, gh, 13f, Color.FromArgb(ghHover ? 22 : 10, 255, 255, 255));
            Theme.DrawRound(g, gx, gy, gw, gh, 13f, Color.FromArgb(ghHover ? 46 : 24, 255, 255, 255), 1f);
            Txt(g, "\uE774", Theme.Glyph(14f), ghHover ? Theme.Lime : Theme.InkSoft, gx + 12f, gy, 22f, gh, SfCenter);
            Txt(g, "GitHub · " + Config.Owner + "/" + Config.Repo, Theme.F(Theme.SemiBold, 10.9f), ghHover ? Theme.Ink : Theme.InkSoft, gx + 38f, gy, gw - 64f, gh, SfLeft);
            Txt(g, Theme.GlyphExternal, Theme.Glyph(10f), ghHover ? Theme.Ink : Theme.Muted, gx + gw - 28f, gy, 16f, gh, SfCenter);
            AddHit("left-github", gx, gy, gw, gh, true, delegate { AppInstaller.OpenUrl(Config.GitHubUrl); });
        }

        private void DrawFooter(Graphics g)
        {
            Font font = Theme.F(Theme.Regular, 10.2f);
            Txt(g, "Загрузки идут только с GitHub Releases · " + Config.Owner + "/" + Config.Repo, font, Theme.MutedDeep, 36f, 570f, 520f, 18f, SfLeft);
            Txt(g, "Лаунчер v" + Config.LauncherVersion, font, Theme.MutedDeep, W - 36f - 180f, 570f, 180f, 18f, SfRight);
        }
    }
}
