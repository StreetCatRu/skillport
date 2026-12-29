using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;

namespace SkillportLauncher
{
    internal sealed partial class LauncherForm
    {
        /* ------------------------- Тело карточки (по состояниям) ------------------------- */

        private void DrawBody(Graphics g)
        {
            switch (_state)
            {
                case UiState.Checking: DrawChecking(g); break;
                case UiState.Idle: DrawSteps(g); break;
                case UiState.Downloading:
                case UiState.Extracting: DrawProgress(g); break;
                case UiState.Ready: DrawReady(g); break;
                case UiState.Launching: DrawLaunching(g); break;
                case UiState.Error: DrawError(g); break;
            }
        }

        private void DrawChecking(Graphics g)
        {
            float cx = InnerX + InnerW / 2f;
            DrawSpinner(g, cx, 250f, 17f, 3.1f, Theme.Aqua, _time);
            Txt(g, "Проверяем обновления на GitHub…", Theme.F(Theme.SemiBold, 13.2f), Color.FromArgb(216, 227, 240), InnerX, 282f, InnerW, 22f, SfCenter);
            Txt(g, "Ищем последний релиз Skillport", Theme.F(Theme.Regular, 11.4f), Theme.Muted, InnerX, 306f, InnerW, 18f, SfCenter);
        }

        private void DrawSteps(Graphics g)
        {
            string assetLine = "win-x64 архив · GitHub Releases";
            if (_latest != null && _latest.Asset != null)
            {
                assetLine = _latest.Asset.Name + " · " + Theme.FormatBytes(_latest.Asset.Size) + " · GitHub Releases";
            }

            Font subFont = Theme.F(Theme.Regular, 11.4f);
            const string subPrefix = "В папку ";
            float subWidth = InnerW - 46f;
            string folder = ShortenPath(_settings.InstallDir, subFont, subWidth - MeasureW(subPrefix, subFont));
            string row2sub = subPrefix + folder;
            string row3sub = _settings.DesktopShortcut
                ? "Автозапуск после установки · ярлык на рабочем столе"
                : "Автозапуск после установки · без ярлыка на рабочем столе";

            string[] titles = new string[]
            {
                "Скачать Skillport" + (_latest != null ? " " + _latest.Version : ""),
                "Распаковать и настроить",
                "Запустить приложение"
            };
            string[] subs = new string[] { assetLine, row2sub, row3sub };
            string[] glyphs = new string[] { Theme.GlyphDownload, Theme.GlyphFolder, Theme.GlyphPlay };
            Color[] tones = new Color[] { Theme.Lime, Theme.Aqua, Theme.Iris };

            Font titleFont = Theme.F(Theme.SemiBold, 12.7f);
            for (int i = 0; i < 3; i++)
            {
                float rowY = 200f + i * 52f;
                Color tone = tones[i];
                float cx = InnerX + 15f, cy = rowY + 19f, r = 15f;
                using (SolidBrush fill = new SolidBrush(Theme.A(tone, 24))) g.FillEllipse(fill, cx - r, cy - r, r * 2f, r * 2f);
                using (Pen ring = new Pen(Theme.A(tone, 70), 1.1f)) g.DrawEllipse(ring, cx - r, cy - r, r * 2f, r * 2f);
                Txt(g, glyphs[i], Theme.Glyph(13f), tone, cx - 10f, cy - 10f, 20f, 20f, SfCenter);
                Txt(g, titles[i], titleFont, Color.FromArgb(236, 242, 249), InnerX + 44f, rowY + 4f, subWidth, 18f, SfLeft);
                Txt(g, subs[i], subFont, Theme.Muted, InnerX + 44f, rowY + 22f, subWidth, 16f, SfLeft);
            }
        }

        private void DrawProgress(Graphics g)
        {
            bool extracting = _state == UiState.Extracting;
            double bytes = extracting ? (double)_extract.Bytes : (double)_transfer.Bytes;
            double total = extracting ? (double)_extract.Total : (double)_transfer.Total;
            if (total <= 0 && !extracting && _latest != null && _latest.Asset != null) total = _latest.Asset.Size;

            double fraction = total > 0 ? bytes / total : 0.0;
            if (fraction < 0) fraction = 0;
            if (fraction > 1) fraction = 1;
            int percent = total > 0 ? (int)Math.Floor(fraction * 100.0) : 0;
            if (percent > 100) percent = 100;

            Txt(g, percent + "%", Theme.F(Theme.ExtraBold, 31f), Theme.Ink, InnerX, 195f, 200f, 46f, SfLeft);

            string counter = extracting
                ? _extract.FilesDone + " из " + _extract.FilesTotal + " файлов"
                : Theme.FormatBytes(bytes) + " / " + Theme.FormatBytes(total);
            Txt(g, counter, Theme.F(Theme.SemiBold, 12.6f), Color.FromArgb(178, 193, 213), InnerX + 190f, 198f, InnerW - 190f, 38f, SfRight);

            /* Полоса прогресса */
            float bx = InnerX, by = 251f, bw = InnerW, bh = 10f;
            Theme.FillRound(g, bx, by, bw, bh, bh / 2f, Color.FromArgb(7, 11, 19));
            Theme.DrawRound(g, bx, by, bw, bh, bh / 2f, Color.FromArgb(22, 255, 255, 255), 1f);

            if (fraction > 0.0005)
            {
                float fillW = (float)(bw * fraction);
                if (fillW < bh) fillW = bh;
                if (fillW > bw - 1f) fillW = bw - 1f;
                using (GraphicsPath clip = Theme.RoundRect(bx, by, fillW, bh, bh / 2f))
                {
                    GraphicsState saved = g.Save();
                    g.SetClip(clip, CombineMode.Intersect);
                    using (LinearGradientBrush fill = Theme.Linear(new RectangleF(bx, by, bw, bh), 0f,
                        new Color[] { Color.FromArgb(222, 254, 154), Color.FromArgb(199, 245, 109), Color.FromArgb(126, 233, 214) },
                        new float[] { 0f, 0.5f, 1f }))
                    {
                        g.FillRectangle(fill, bx, by, fillW, bh);
                    }
                    float band = 64f;
                    float travel = bw + band * 2f;
                    float sx = bx - band * 2f + (float)((_time * 0.45) % 1.0) * travel;
                    using (LinearGradientBrush shine = Theme.Linear(new RectangleF(sx, by, band * 2f, bh), 0f,
                        new Color[] { Color.FromArgb(0, 255, 255, 255), Color.FromArgb(96, 255, 255, 255), Color.FromArgb(0, 255, 255, 255) },
                        new float[] { 0f, 0.5f, 1f }))
                    {
                        g.FillRectangle(shine, sx, by, band * 2f, bh);
                    }
                    g.Restore(saved);
                }
            }

            /* Подписи под полосой */
            Font statusFont = Theme.F(Theme.Regular, 11.6f);
            Font valueFont = Theme.F(Theme.SemiBold, 11.6f);
            string rightText;
            if (extracting)
            {
                rightText = total > 0 ? Theme.FormatBytes(bytes) + " из " + Theme.FormatBytes(total) : Theme.FormatBytes(bytes);
            }
            else
            {
                double speed = _transfer.BytesPerSecond;
                if (speed > 0)
                {
                    double eta = total > 0 ? Math.Max(0, (total - bytes) / speed) : 0;
                    rightText = Theme.FormatSpeed(speed) + (eta > 1 ? " · осталось " + Theme.FormatEta(eta) : "");
                }
                else
                {
                    rightText = "Соединение…";
                }
            }
            float rightW = MeasureW(rightText, valueFont) + 2f;
            string leftText;
            if (extracting)
            {
                leftText = "Распаковываем файлы Skillport…";
            }
            else
            {
                string prefix = "Скачиваем ";
                string name = _latest != null && _latest.Asset != null ? _latest.Asset.Name : "архив";
                leftText = prefix + FitEnd(name, statusFont, InnerW - rightW - 24f - MeasureW(prefix, statusFont));
            }
            Txt(g, leftText, statusFont, Theme.Muted, InnerX, 274f, InnerW - rightW - 14f, 18f, SfLeft);
            Txt(g, rightText, valueFont, Color.FromArgb(214, 244, 166), InnerX + InnerW - rightW, 274f, rightW, 18f, SfRight);

            string hint = extracting
                ? "Проверяем архив и готовим файлы приложения"
                : "Можно свернуть окно — загрузка продолжится";
            Txt(g, hint, Theme.F(Theme.Regular, 11.1f), Theme.MutedDeep, InnerX, 302f, InnerW, 16f, SfLeft);
        }

        private void DrawReady(Graphics g)
        {
            Color accent = (_updateAvailable || _checkFailed) ? Theme.Amber : Theme.Lime;
            float tx = InnerX, ty = 200f, tw = InnerW, th = 112f;
            Theme.FillRound(g, tx, ty, tw, th, 16f, Theme.A(accent, 15));
            Theme.DrawRound(g, tx, ty, tw, th, 16f, Theme.A(accent, 44), 1f);

            float cx = tx + 42f, cy = ty + 46f, cr = 21f;
            using (SolidBrush fill = new SolidBrush(Theme.A(accent, 30))) g.FillEllipse(fill, cx - cr, cy - cr, cr * 2f, cr * 2f);
            using (Pen ring = new Pen(Theme.A(accent, 96), 1.2f)) g.DrawEllipse(ring, cx - cr, cy - cr, cr * 2f, cr * 2f);
            string glyph = _updateAvailable ? Theme.GlyphDownload : Theme.GlyphCheck;
            Txt(g, glyph, Theme.Glyph(18f), accent, cx - 12f, cy - 12f, 24f, 24f, SfCenter);

            string version = _installed != null ? _installed.Version : "";
            string title = (_updateAvailable && _latest != null) ? "Доступно обновление " + _latest.Version : "Установлена версия " + version;
            Txt(g, title, Theme.F(Theme.Bold, 15.6f), Theme.Ink, tx + 78f, ty + 15f, tw - 94f, 26f, SfLeft);

            string line1;
            Color line1Color;
            if (_updateAvailable)
            {
                line1 = "Сейчас установлена " + version + " · обновим файлы и ярлык";
                line1Color = Theme.InkSoft;
            }
            else if (_checkFailed)
            {
                line1 = "Проверить обновления не удалось — запуск всё равно доступен";
                line1Color = Color.FromArgb(242, 198, 131);
            }
            else
            {
                line1 = "Установлена последняя версия · можно запускать";
                line1Color = Theme.InkSoft;
            }
            Txt(g, line1, Theme.F(Theme.Regular, 11.6f), line1Color, tx + 78f, ty + 42f, tw - 94f, 20f, SfLeft);

            string path = _installed != null ? _installed.AppDir : "";
            Txt(g, ShortenPath(path, Theme.Mono(10.8f), tw - 98f), Theme.Mono(10.8f), Theme.Muted, tx + 78f, ty + 65f, tw - 94f, 20f, SfLeft);

            string dateLine = FormatInstalledDate(_installed);
            if (dateLine.Length > 0)
            {
                Txt(g, dateLine, Theme.F(Theme.Regular, 11f), Theme.MutedDeep, tx, 320f, tw, 18f, SfLeft);
            }
        }

        private static string FormatInstalledDate(InstalledState state)
        {
            if (state == null || string.IsNullOrEmpty(state.InstalledAt)) return string.Empty;
            DateTime parsed;
            if (!DateTime.TryParse(state.InstalledAt, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out parsed)) return string.Empty;
            try
            {
                return "Установлено " + parsed.ToLocalTime().ToString("d MMMM yyyy", CultureInfo.GetCultureInfo("ru-RU"));
            }
            catch
            {
                return string.Empty;
            }
        }

        private void DrawLaunching(Graphics g)
        {
            float cx = InnerX + InnerW / 2f;
            DrawSpinner(g, cx, 246f, 17f, 3.1f, Theme.Lime, _time);
            Txt(g, "Запускаем Skillport…", Theme.F(Theme.Bold, 15.5f), Theme.Ink, InnerX, 278f, InnerW, 24f, SfCenter);
            Txt(g, "Окно лаунчера закроется автоматически", Theme.F(Theme.Regular, 11.4f), Theme.Muted, InnerX, 304f, InnerW, 18f, SfCenter);
        }

        private static readonly StringFormat SfMeasure = StringFormat.GenericTypographic;

        private void DrawError(Graphics g)
        {
            float tx = InnerX, ty = 200f, tw = InnerW;
            Font msgFont = Theme.F(Theme.Medium, 12.6f);
            Font hintFont = Theme.F(Theme.Regular, 11.2f);
            float textW = tw - 92f;
            /* Высота плашки считается по реальному переносу строк: короткая
               ошибка получает компактную плашку без пустоты посередине. */
            float msgH = string.IsNullOrEmpty(_errorText) ? 0f : MeasureGraphics.MeasureString(_errorText, msgFont, (int)Math.Ceiling(textW), SfMeasure).Height;
            float hintH = string.IsNullOrEmpty(_errorHint) ? 0f : MeasureGraphics.MeasureString(_errorHint, hintFont, (int)Math.Ceiling(textW), SfMeasure).Height;
            float gap = (msgH > 0f && hintH > 0f) ? 4f : 0f;
            float padY = 17f;
            float contentH = msgH + gap + hintH;
            float th = Math.Max(76f, contentH + padY * 2f);

            Theme.FillRound(g, tx, ty, tw, th, 16f, Theme.A(Theme.Red, 16));
            Theme.DrawRound(g, tx, ty, tw, th, 16f, Theme.A(Theme.Red, 54), 1f);

            float cx = tx + 40f, cy = ty + th / 2f, cr = 19f;
            using (SolidBrush fill = new SolidBrush(Theme.A(Theme.Red, 30))) g.FillEllipse(fill, cx - cr, cy - cr, cr * 2f, cr * 2f);
            using (Pen ring = new Pen(Theme.A(Theme.Red, 96), 1.2f)) g.DrawEllipse(ring, cx - cr, cy - cr, cr * 2f, cr * 2f);
            Txt(g, Theme.GlyphError, Theme.Glyph(16f), Theme.Red, cx - 12f, cy - 12f, 24f, 24f, SfCenter);

            float top = ty + (th - contentH) / 2f;
            if (msgH > 0f)
            {
                TxtWrap(g, _errorText, msgFont, Color.FromArgb(247, 216, 216), tx + 72f, top - 2f, textW, msgH + 6f, SfWrap);
            }
            if (hintH > 0f)
            {
                TxtWrap(g, _errorHint, hintFont, Color.FromArgb(160, 176, 196), tx + 72f, top + msgH + gap + 1f, textW, hintH + 6f, SfWrap);
            }
        }
    }
}
