using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

namespace SkillportLauncher
{
    internal sealed partial class LauncherForm
    {
        /* ------------------------------ Карточка ----------------------------- */

        private void DrawCard(Graphics g)
        {
            RectangleF card = new RectangleF(CardX, CardY, CardW, CardH);

            /* Мягкая тень под карточкой */
            for (int i = 4; i >= 1; i--)
            {
                float grow = i * 5f;
                Theme.FillRound(g, card.X - grow * 0.45f, card.Y + 5f + grow * 0.35f, card.Width + grow * 0.9f, card.Height + grow * 0.55f, 22f + grow * 0.5f, Color.FromArgb(15, 0, 0, 0));
            }

            using (GraphicsPath path = Theme.RoundRect(card.X, card.Y, card.Width, card.Height, 22f))
            using (LinearGradientBrush fill = Theme.Linear(card, 90f,
                new Color[] { Color.FromArgb(15, 21, 34), Color.FromArgb(11, 16, 26) },
                new float[] { 0f, 1f }))
            {
                g.FillPath(fill, path);
            }
            Theme.DrawRound(g, card.X, card.Y, card.Width, card.Height, 22f, Color.FromArgb(24, 255, 255, 255), 1f);

            /* Тонкий блик по верхней кромке */
            using (LinearGradientBrush edge = Theme.Linear(new RectangleF(CardX + 26f, CardY, CardW - 52f, 1f), 0f,
                new Color[] { Color.FromArgb(0, 255, 255, 255), Color.FromArgb(52, 255, 255, 255), Color.FromArgb(0, 255, 255, 255) },
                new float[] { 0f, 0.5f, 1f }))
            using (Pen pen = new Pen(edge, 1f))
            {
                g.DrawLine(pen, CardX + 26f, CardY + 1f, CardX + CardW - 26f, CardY + 1f);
            }

            DrawHeader(g);
            DrawBody(g);
            DrawOptions(g);
            DrawLinks(g);
            DrawPrimaryButton(g);
        }

        private void GetHeader(out string overline, out Color accent, out string title, out string subtitle)
        {
            switch (_state)
            {
                case UiState.Checking:
                    overline = "ПРОВЕРКА"; accent = Theme.Aqua;
                    title = "Проверяем обновления";
                    subtitle = "Смотрим последний релиз Skillport на GitHub Releases.";
                    break;
                case UiState.Idle:
                    overline = "УСТАНОВКА"; accent = Theme.Lime;
                    title = "Установить Skillport";
                    subtitle = _latest != null
                        ? "Скачаем Skillport " + _latest.Version + " с GitHub Releases — установка займёт меньше минуты."
                        : "Скачаем последнюю версию с GitHub Releases — установка займёт меньше минуты.";
                    break;
                case UiState.Downloading:
                    overline = "ЗАГРУЗКА"; accent = Theme.Aqua;
                    title = "Скачиваем Skillport";
                    subtitle = _latest != null && _latest.Asset != null
                        ? "Загружаем архив " + _latest.Asset.Name + " с GitHub Releases."
                        : "Загружаем архив с GitHub Releases.";
                    break;
                case UiState.Extracting:
                    overline = "УСТАНОВКА"; accent = Theme.Aqua;
                    title = "Распаковываем файлы";
                    subtitle = "Осталось распаковать архив и создать ярлык.";
                    break;
                case UiState.Ready:
                    if (_updateAvailable && _latest != null && _installed != null)
                    {
                        overline = "ОБНОВЛЕНИЕ"; accent = Theme.Amber;
                        title = "Доступна новая версия";
                        subtitle = "Установлена " + _installed.Version + ", а на GitHub уже есть " + _latest.Version + ". Обновим файлы и ярлыки.";
                    }
                    else if (_checkFailed)
                    {
                        overline = "ГОТОВО"; accent = Theme.Amber;
                        title = "Skillport установлен";
                        subtitle = "Не удалось проверить обновления — возможно, нет связи с GitHub. Запустить приложение всё равно можно.";
                    }
                    else
                    {
                        overline = "ГОТОВО"; accent = Theme.Lime;
                        title = "Skillport установлен";
                        subtitle = "Установлена актуальная версия — можно запускать и подключать агентов.";
                    }
                    break;
                case UiState.Launching:
                    overline = "ЗАПУСК"; accent = Theme.Lime;
                    title = "Открываем Skillport";
                    subtitle = "Приложение запускается — окно лаунчера скоро закроется.";
                    break;
                default:
                    overline = "ОШИБКА"; accent = Theme.Red;
                    title = string.IsNullOrEmpty(_errorTitle) ? "Что-то пошло не так" : _errorTitle;
                    if (_errorTitle == "Не удалось установить Skillport")
                        subtitle = "Установка прервана. Повторите попытку или выберите другую папку.";
                    else if (_errorTitle == "Не удалось запустить Skillport")
                        subtitle = "Приложение не запустилось. Попробуйте ещё раз или откройте его вручную.";
                    else
                        subtitle = "Проверьте подключение к интернету и попробуйте ещё раз.";
                    break;
            }
        }

        private void DrawHeader(Graphics g)
        {
            string overline, title, subtitle;
            Color accent;
            GetHeader(out overline, out accent, out title, out subtitle);

            using (SolidBrush dot = new SolidBrush(accent)) g.FillEllipse(dot, InnerX, 104f, 6f, 6f);
            Tracked(g, overline, Theme.F(Theme.Bold, 9.8f), accent, InnerX + 14f, 98.5f, 320f, 17f, 1.25f, StringAlignment.Near);
            Txt(g, title, Theme.F(Theme.Bold, 22f), Theme.Ink, InnerX, 116f, InnerW, 34f, SfLeft);
            TxtWrap(g, subtitle, Theme.F(Theme.Regular, 12.4f), Theme.InkSoft, InnerX, 151f, InnerW, 42f, SfWrap);
        }

        /* --------------------------- Папка и опции --------------------------- */

        private void DrawOptions(Graphics g)
        {
            float divY = 362f;
            using (Pen divider = new Pen(Color.FromArgb(16, 255, 255, 255), 1f))
            {
                g.DrawLine(divider, InnerX, divY, InnerX + InnerW, divY);
            }

            Tracked(g, "ПАПКА УСТАНОВКИ", Theme.F(Theme.Bold, 9.2f), _busy ? Theme.MutedDeep : Theme.Muted, InnerX, 371f, 320f, 14f, 1.05f, StringAlignment.Near);

            Font linkFont = Theme.F(Theme.SemiBold, 11.6f);
            string changeText = "Изменить…";
            float changeW = MeasureW(changeText, linkFont) + 2f;
            float pathMax = InnerW - changeW - 22f;
            Font pathFont = Theme.Mono(11.2f);
            string pathText = ShortenPath(_settings.InstallDir, pathFont, pathMax);
            Txt(g, pathText, pathFont, _busy ? Color.FromArgb(114, 128, 148) : Color.FromArgb(188, 202, 220), InnerX, 387f, pathMax, 20f, SfLeft);

            bool changeHover = !_busy && _hoverId == "folder-change";
            float changeX = InnerX + InnerW - changeW;
            Color changeColor = !_busy ? (changeHover ? Theme.LimeBright : Theme.Lime) : Theme.MutedDeep;
            Txt(g, changeText, linkFont, changeColor, changeX, 387f, changeW, 20f, SfLeft);
            if (!_busy) AddHit("folder-change", changeX - 6f, 385f, changeW + 10f, 24f, true, ChangeInstallDir);

            Font cbFont = Theme.F(Theme.Medium, 11.9f);
            const string desktopLabel = "Ярлык на рабочем столе";
            const string launchLabel = "Запускать после установки";
            DrawCheckbox(g, InnerX, 416f, desktopLabel, _settings.DesktopShortcut, !_busy, "chk-desktop", new Action(ToggleDesktopShortcut), cbFont);
            float secondX = InnerX + 18f + 8f + MeasureW(desktopLabel, cbFont) + 26f;
            DrawCheckbox(g, secondX, 416f, launchLabel, _settings.LaunchAfterInstall, !_busy, "chk-launch", new Action(ToggleLaunchAfterInstall), cbFont);
        }

        private void DrawCheckbox(Graphics g, float x, float y, string label, bool isChecked, bool enabled, string id, Action onToggle, Font font)
        {
            bool hover = enabled && _hoverId == id;
            float bx = x, by = y + 1f, bs = 18f;

            if (isChecked)
            {
                Color c1 = hover ? Color.FromArgb(240, 255, 190) : Color.FromArgb(226, 253, 146);
                Color c2 = hover ? Color.FromArgb(205, 248, 122) : Color.FromArgb(166, 238, 142);
                if (!enabled) { c1 = Theme.Mix(c1, Theme.Panel, 0.55f); c2 = Theme.Mix(c2, Theme.Panel, 0.55f); }
                using (GraphicsPath path = Theme.RoundRect(bx, by, bs, bs, 6f))
                using (LinearGradientBrush fill = Theme.Linear(new RectangleF(bx, by, bs, bs), 35f, new Color[] { c1, c2 }, new float[] { 0f, 1f }))
                {
                    g.FillPath(fill, path);
                }
                using (Pen pen = new Pen(enabled ? Theme.ButtonInk : Color.FromArgb(110, 128, 112), 2.1f))
                {
                    pen.StartCap = LineCap.Round;
                    pen.EndCap = LineCap.Round;
                    pen.LineJoin = LineJoin.Round;
                    g.DrawLines(pen, new PointF[]
                    {
                        new PointF(bx + 4.4f, by + 9.3f),
                        new PointF(bx + 7.7f, by + 12.6f),
                        new PointF(bx + 13.6f, by + 5.9f)
                    });
                }
            }
            else
            {
                Theme.FillRound(g, bx, by, bs, bs, 6f, Color.FromArgb(9, 13, 22));
                Theme.DrawRound(g, bx, by, bs, bs, 6f, Color.FromArgb(hover ? 92 : (enabled ? 40 : 20), 255, 255, 255), 1.2f);
            }

            float labelW = MeasureW(label, font);
            Color textColor = !enabled ? Theme.MutedDeep : (hover ? Theme.Ink : Color.FromArgb(210, 222, 236));
            Txt(g, label, font, textColor, x + bs + 8f, y, labelW + 8f, 20f, SfLeft);
            if (enabled) AddHit(id, x, y - 3f, bs + 8f + labelW + 6f, 26f, true, onToggle);
        }

        /* --------------------------- Вторичные ссылки ------------------------ */

        private static LinkDef MakeLink(string id, string text, bool right, Action action)
        {
            LinkDef link = new LinkDef();
            link.Id = id;
            link.Text = text;
            link.Right = right;
            link.Action = action;
            return link;
        }

        private List<LinkDef> GetLinks()
        {
            List<LinkDef> links = new List<LinkDef>();
            switch (_state)
            {
                case UiState.Checking:
                    links.Add(MakeLink("lnk-github", "Открыть GitHub", false, delegate { AppInstaller.OpenUrl(Config.GitHubUrl); }));
                    break;
                case UiState.Idle:
                    links.Add(MakeLink("lnk-github", "Открыть GitHub", false, delegate { AppInstaller.OpenUrl(Config.GitHubUrl); }));
                    links.Add(MakeLink("lnk-check", "Проверить обновления", true, BeginCheck));
                    break;
                case UiState.Ready:
                    if (_updateAvailable)
                    {
                        links.Add(MakeLink("lnk-launch-old", "Запустить текущую", false, LaunchAndClose));
                        links.Add(MakeLink("lnk-folder", "Открыть папку", false, delegate { OpenInstalledFolder(); }));
                        links.Add(MakeLink("lnk-check", "Проверить обновления", true, BeginCheck));
                    }
                    else if (_checkFailed)
                    {
                        links.Add(MakeLink("lnk-folder", "Открыть папку", false, delegate { OpenInstalledFolder(); }));
                        links.Add(MakeLink("lnk-retry", "Повторить проверку", true, BeginCheck));
                    }
                    else
                    {
                        links.Add(MakeLink("lnk-folder", "Открыть папку", false, delegate { OpenInstalledFolder(); }));
                        if (_latest != null)
                        {
                            links.Add(MakeLink("lnk-reinstall", "Переустановить", false, BeginInstall));
                        }
                        links.Add(MakeLink("lnk-check", "Проверить обновления", true, BeginCheck));
                    }
                    break;
                case UiState.Error:
                    links.Add(MakeLink("lnk-releases", "Открыть GitHub Releases", false, delegate { AppInstaller.OpenUrl(Config.ReleasesUrl); }));
                    break;
            }
            return links;
        }

        private void DrawLinks(Graphics g)
        {
            List<LinkDef> links = GetLinks();
            if (links.Count == 0) return;

            Font font = Theme.F(Theme.SemiBold, 11.5f);
            const float y = 446f, h = 20f, gap = 20f;

            float leftX = InnerX;
            for (int i = 0; i < links.Count; i++)
            {
                LinkDef link = links[i];
                if (link.Right) continue;
                float w = MeasureW(link.Text, font);
                bool hover = _hoverId == link.Id;
                Txt(g, link.Text, font, hover ? Theme.Lime : Color.FromArgb(161, 179, 201), leftX, y, w + 4f, h, SfLeft);
                AddHit(link.Id, leftX - 5f, y - 2f, w + 12f, h + 4f, true, link.Action);
                leftX += w + gap;
            }

            float rightTotal = 0f;
            int rightCount = 0;
            for (int i = 0; i < links.Count; i++)
            {
                if (!links[i].Right) continue;
                rightTotal += MeasureW(links[i].Text, font);
                rightCount++;
            }
            rightTotal += gap * Math.Max(0, rightCount - 1);
            float rightX = InnerX + InnerW - rightTotal;
            for (int i = 0; i < links.Count; i++)
            {
                LinkDef link = links[i];
                if (!link.Right) continue;
                float w = MeasureW(link.Text, font);
                bool hover = _hoverId == link.Id;
                Txt(g, link.Text, font, hover ? Theme.Lime : Color.FromArgb(161, 179, 201), rightX, y, w + 4f, h, SfLeft);
                AddHit(link.Id, rightX - 5f, y - 2f, w + 12f, h + 4f, true, link.Action);
                rightX += w + gap;
            }
        }

        /* ---------------------------- Кнопка действия ------------------------ */

        private PrimaryDef GetPrimary()
        {
            PrimaryDef def = new PrimaryDef();
            switch (_state)
            {
                case UiState.Checking:
                    def.Label = "Проверяем обновления…"; def.Glyph = Theme.GlyphRefresh; def.Kind = ButtonKind.Disabled; def.Enabled = false;
                    break;
                case UiState.Idle:
                    def.Label = "Скачать и установить"; def.Glyph = Theme.GlyphDownload; def.Kind = ButtonKind.Accent; def.Enabled = true;
                    def.Action = BeginInstall;
                    break;
                case UiState.Downloading:
                    def.Label = _cancelling ? "Отменяем…" : "Отменить загрузку"; def.Glyph = Theme.GlyphCancel; def.Kind = ButtonKind.Neutral; def.Enabled = !_cancelling;
                    def.Action = delegate { CancelCurrent(); };
                    break;
                case UiState.Extracting:
                    def.Label = _cancelling ? "Отменяем…" : "Отменить установку"; def.Glyph = Theme.GlyphCancel; def.Kind = ButtonKind.Neutral; def.Enabled = !_cancelling;
                    def.Action = delegate { CancelCurrent(); };
                    break;
                case UiState.Ready:
                    if (_updateAvailable && _latest != null && _installed != null)
                    {
                        def.Label = "Обновить до " + _latest.Version; def.Glyph = Theme.GlyphUpdate; def.Kind = ButtonKind.Accent; def.Enabled = true;
                        def.Action = BeginInstall;
                    }
                    else
                    {
                        def.Label = "Запустить Skillport"; def.Glyph = Theme.GlyphPlay; def.Kind = ButtonKind.Accent; def.Enabled = true;
                        def.Action = LaunchAndClose;
                    }
                    break;
                case UiState.Launching:
                    def.Label = "Запускаем…"; def.Glyph = Theme.GlyphPlay; def.Kind = ButtonKind.Disabled; def.Enabled = false;
                    break;
                default:
                    def.Label = "Попробовать снова"; def.Glyph = Theme.GlyphRefresh; def.Kind = ButtonKind.Accent; def.Enabled = true;
                    def.Action = _errorRetry != null ? _errorRetry : new Action(BeginCheck);
                    break;
            }
            return def;
        }

        private static void DrawButtonContent(Graphics g, string label, string glyph, Color color, RectangleF rect)
        {
            Font font = Theme.F(Theme.Bold, 14.3f);
            Font glyphFont = Theme.Glyph(14f);
            float textW = MeasureW(label, font);
            float glyphW = string.IsNullOrEmpty(glyph) ? 0f : 18f + 10f;
            float total = glyphW + textW;
            float x = rect.X + (rect.Width - total) / 2f;
            if (glyphW > 0f)
            {
                Txt(g, glyph, glyphFont, color, x, rect.Y, 18f, rect.Height, SfCenter);
                x += glyphW;
            }
            Txt(g, label, font, color, x, rect.Y, textW + 32f, rect.Height, SfLeftPlain);
        }

        private void DrawPrimaryButton(Graphics g)
        {
            PrimaryDef def = GetPrimary();
            RectangleF rect = ButtonRect;
            bool hover = def.Enabled && _hoverId == "primary";
            bool pressed = def.Enabled && _pressedId == "primary";
            if (pressed) rect.Y += 1f;

            if (def.Kind == ButtonKind.Accent && def.Enabled)
            {
                Theme.FillRound(g, rect.X - 1f, rect.Y + 3f, rect.Width + 2f, rect.Height, 16f, Theme.A(Theme.Lime, hover ? 36 : 22));
                Color c1 = Color.FromArgb(226, 255, 158);
                Color c2 = Color.FromArgb(199, 245, 109);
                Color c3 = Color.FromArgb(160, 238, 160);
                if (hover) { c1 = Theme.Mix(c1, Color.White, 0.22f); c2 = Theme.Mix(c2, Color.White, 0.22f); c3 = Theme.Mix(c3, Color.White, 0.22f); }
                if (pressed) { c1 = Theme.Mix(c1, Color.Black, 0.10f); c2 = Theme.Mix(c2, Color.Black, 0.10f); c3 = Theme.Mix(c3, Color.Black, 0.10f); }
                using (GraphicsPath path = Theme.RoundRect(rect.X, rect.Y, rect.Width, rect.Height, 15f))
                using (LinearGradientBrush fill = Theme.Linear(rect, 12f, new Color[] { c1, c2, c3 }, new float[] { 0f, 0.55f, 1f }))
                {
                    g.FillPath(fill, path);
                }
                using (Pen shine = new Pen(Color.FromArgb(120, 255, 255, 255), 1.1f))
                {
                    shine.StartCap = LineCap.Round;
                    shine.EndCap = LineCap.Round;
                    g.DrawLine(shine, rect.X + 18f, rect.Y + 1.8f, rect.X + rect.Width - 18f, rect.Y + 1.8f);
                }
                DrawButtonContent(g, def.Label, def.Glyph, Theme.ButtonInk, rect);
            }
            else if (def.Kind == ButtonKind.Neutral)
            {
                Theme.FillRound(g, rect.X, rect.Y, rect.Width, rect.Height, 15f, hover ? Color.FromArgb(26, 36, 54) : Color.FromArgb(17, 24, 38));
                Theme.DrawRound(g, rect.X, rect.Y, rect.Width, rect.Height, 15f, Color.FromArgb(hover ? 76 : 34, 255, 255, 255), 1.2f);
                DrawButtonContent(g, def.Label, def.Glyph, Color.FromArgb(234, 240, 248), rect);
            }
            else
            {
                Theme.FillRound(g, rect.X, rect.Y, rect.Width, rect.Height, 15f, Color.FromArgb(12, 255, 255, 255));
                Theme.DrawRound(g, rect.X, rect.Y, rect.Width, rect.Height, 15f, Color.FromArgb(18, 255, 255, 255), 1f);
                DrawButtonContent(g, def.Label, def.Glyph, Color.FromArgb(122, 139, 162), rect);
            }

            if (def.Enabled && def.Action != null)
            {
                AddHit("primary", ButtonRect.X, ButtonRect.Y, ButtonRect.Width, ButtonRect.Height, true, def.Action, true);
            }
        }
    }
}
