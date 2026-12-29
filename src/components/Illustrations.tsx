import { useI18n } from '../lib/i18n';

const SPARKLE_PATH =
  'M12 0c.7 7.2 4.1 10.6 11.3 11.3C16.1 12 12.7 15.4 12 22.6 11.3 15.4 7.9 12 .7 11.3 7.9 10.6 11.3 7.2 12 0Z';

function SparkleGlyph() {
  return (
    <>
      <path d={SPARKLE_PATH} />
      <path d="M20 15c.3 2.9 1.6 4.2 4.5 4.5-2.9.3-4.2 1.6-4.5 4.5-.3-2.9-1.6-4.2-4.5-4.5 2.9-.3 4.2-1.6 4.5-4.5Z" />
    </>
  );
}

function PlugGlyph() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2.5v5.1M15 2.5v5.1" />
      <path d="M6 7.6h12v3.8a6 6 0 0 1-12 0V7.6Z" />
      <path d="M12 17.4v4.1" />
    </g>
  );
}

function BlocksGlyph() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7.4" height="7.4" rx="1.8" />
      <rect x="13.6" y="3" width="7.4" height="7.4" rx="1.8" />
      <rect x="3" y="13.6" width="7.4" height="7.4" rx="1.8" />
      <path d="M17.3 13.9v6.8M13.9 17.3h6.8" />
    </g>
  );
}

function PlusGlyph() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
      <path d="M12 5.5v13M5.5 12h13" />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero illustration                                                         */
/* -------------------------------------------------------------------------- */

export function HeroPortArt() {
  const { t } = useI18n();
  return (
    <svg className="hero-art" viewBox="0 0 420 300" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="hp-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" className="art-stop-halo-a" />
          <stop offset="0.55" className="art-stop-halo-b" />
          <stop offset="1" className="art-stop-halo-c" />
        </radialGradient>
        <linearGradient id="hp-hub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="art-stop-hub-a" />
          <stop offset="1" className="art-stop-hub-b" />
        </linearGradient>
        <linearGradient id="hp-edge" x1="146" y1="86" x2="280" y2="216" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E6FFA8" />
          <stop offset="0.52" stopColor="#8DEF88" />
          <stop offset="1" stopColor="#5FE2D3" />
        </linearGradient>
        <linearGradient id="hp-glyph" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1FFC7" />
          <stop offset="0.5" stopColor="#A6F386" />
          <stop offset="1" stopColor="#64E5D4" />
        </linearGradient>
      </defs>

      {/* Ореол и орбиты */}
      <circle cx="212" cy="152" r="138" fill="url(#hp-halo)" />
      <ellipse
        cx="212"
        cy="152"
        rx="178"
        ry="86"
        transform="rotate(-17 212 152)"
        className="art-orbit"
        strokeDasharray="3 8"
      />
      <ellipse
        cx="212"
        cy="152"
        rx="152"
        ry="69"
        transform="rotate(27 212 152)"
        className="art-orbit art-orbit--faint"
        strokeDasharray="2 9"
      />

      {/* Декоративные точки и звёзды */}
      <circle cx="76" cy="128" r="3" className="art-fill-iris" />
      <circle cx="345" cy="112" r="2.6" className="art-fill-aqua" />
      <circle cx="330" cy="258" r="2.8" className="art-fill-lime" />
      <g className="art-fill-lime" transform="translate(357 34) scale(0.76)">
        <path d={SPARKLE_PATH} />
      </g>
      <g className="art-fill-aqua" transform="translate(24 26) scale(0.4)" opacity="0.85">
        <path d={SPARKLE_PATH} />
      </g>
      <path d="M376 184h10M381 179v10" className="art-plus" />
      <path d="M42 206h8M46 202v8" className="art-plus" />

      {/* Линии-связи */}
      <path className="art-link" d="M148 63C166 63 173 80 183 99" />
      <path className="art-link art-link--delay" d="M286 58C270 64 262 82 252 99" />
      <path className="art-link" d="M286 222C268 218 258 211 248 201" />
      <path className="art-link art-link--delay" d="M150 249C174 246 186 228 195 208" />
      <circle cx="148" cy="63" r="3" className="art-anchor art-fill-lime" />
      <circle cx="286" cy="58" r="3" className="art-anchor art-fill-aqua" />
      <circle cx="286" cy="222" r="3" className="art-anchor art-fill-iris" />
      <circle cx="150" cy="249" r="2.6" className="art-anchor art-fill-green" />

      {/* Центральный порт */}
      <g transform="translate(212 152)">
        <circle r="89" className="art-hub-ring art-ring-spin" strokeDasharray="118 76" strokeLinecap="round" />
        <circle cx="63" cy="-63" r="4.2" className="art-fill-aqua" />
        <g transform="rotate(-8)">
          <ellipse cx="0" cy="77" rx="56" ry="12" className="art-hub-shadow" />
          <rect
            x="-62"
            y="-62"
            width="124"
            height="124"
            rx="34"
            fill="url(#hp-hub)"
            stroke="url(#hp-edge)"
            strokeWidth="1.6"
          />
          <rect x="-52" y="-52" width="104" height="104" rx="26" className="art-hub-inner" />
          <path
            d="M41.5 17H28.5A7.5 7.5 0 0 0 28.5 32H35.5A7.5 7.5 0 0 1 35.5 47H22.5"
            transform="translate(-56 -56) scale(1.75)"
            stroke="url(#hp-glyph)"
            strokeWidth="6.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Чип «Навыки» */}
      <g transform="translate(6 38)">
        <g className="art-float art-float--1">
          <g transform="rotate(-4 71 24)">
            <rect width="142" height="48" rx="15" className="art-chip-bg" />
            <rect x="9" y="9" width="30" height="30" rx="9.5" className="art-icon-bg art-icon-bg--lime" />
            <g transform="translate(14.7 14.7) scale(0.78)" className="art-glyph art-glyph--lime">
              <SparkleGlyph />
            </g>
            <text x="48" y="23.5" className="art-chip-label">
              SKILL
            </text>
            <text x="48" y="36.5" className="art-chip-sub">
              {t('hero.chip.skills')}
            </text>
            <circle cx="128" cy="15" r="2.6" className="art-fill-lime" />
          </g>
        </g>
      </g>

      {/* Чип «MCP» */}
      <g transform="translate(278 26)">
        <g className="art-float art-float--2">
          <g transform="rotate(4 68 24)">
            <rect width="136" height="48" rx="15" className="art-chip-bg" />
            <rect x="9" y="9" width="30" height="30" rx="9.5" className="art-icon-bg art-icon-bg--aqua" />
            <g transform="translate(14.6 14.6) scale(0.78)" className="art-glyph art-glyph--aqua">
              <PlugGlyph />
            </g>
            <text x="48" y="23.5" className="art-chip-label">
              MCP
            </text>
            <text x="48" y="36.5" className="art-chip-sub">
              {t('hero.chip.servers')}
            </text>
            <circle cx="122" cy="15" r="2.6" className="art-fill-aqua" />
          </g>
        </g>
      </g>

      {/* Чип «Плагины» */}
      <g transform="translate(266 224)">
        <g className="art-float art-float--3">
          <g transform="rotate(-3 73 24)">
            <rect width="146" height="48" rx="15" className="art-chip-bg" />
            <rect x="9" y="9" width="30" height="30" rx="9.5" className="art-icon-bg art-icon-bg--iris" />
            <g transform="translate(14.8 14.8) scale(0.77)" className="art-glyph art-glyph--iris">
              <BlocksGlyph />
            </g>
            <text x="48" y="23.5" className="art-chip-label">
              PLUGIN
            </text>
            <text x="48" y="36.5" className="art-chip-sub">
              {t('hero.chip.plugins')}
            </text>
            <circle cx="132" cy="15" r="2.6" className="art-fill-iris" />
          </g>
        </g>
      </g>

      {/* Мини-чип OpenCode */}
      <g transform="translate(18 238) rotate(2 64 16)">
        <rect width="128" height="32" rx="16" className="art-chip-bg" />
        <circle cx="17" cy="16" r="4" className="art-fill-green" />
        <text x="29" y="19.8" className="art-pill-label">
          OPENCODE
        </text>
        <path d="M106 11.5l3.4 3.5-3.4 3.5M111 11.5l3.4 3.5-3.4 3.5" className="art-chevrons" />
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Empty catalog illustration                                                */
/* -------------------------------------------------------------------------- */

export function EmptyCatalogArt() {
  return (
    <svg className="empty-art" viewBox="0 0 240 160" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ec-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" className="art-stop-halo-a" />
          <stop offset="0.6" className="art-stop-halo-b" />
          <stop offset="1" className="art-stop-halo-c" />
        </radialGradient>
      </defs>

      <circle cx="120" cy="82" r="72" fill="url(#ec-halo)" />
      <ellipse
        cx="120"
        cy="84"
        rx="104"
        ry="47"
        transform="rotate(-8 120 84)"
        className="art-orbit"
        strokeDasharray="3 7"
      />

      <g className="art-fill-lime" transform="translate(201 16) scale(0.62)">
        <path d={SPARKLE_PATH} />
      </g>
      <g className="art-fill-aqua" transform="translate(22 24) scale(0.4)" opacity="0.85">
        <path d={SPARKLE_PATH} />
      </g>
      <path d="M216 118h8M220 114v8" className="art-plus" />

      {/* Левая карточка-заготовка */}
      <g transform="translate(68 64) rotate(-9)">
        <rect x="-35" y="-25" width="86" height="60" rx="16" className="art-chip-bg art-dashed art-stroke-iris" />
        <rect x="-21" y="-13" width="26" height="26" rx="8" className="art-icon-bg art-icon-bg--iris" />
        <g transform="translate(-15.8 -7.8) scale(0.66)" className="art-glyph art-glyph--iris">
          <BlocksGlyph />
        </g>
        <rect x="12" y="-9" width="28" height="6" rx="3" className="art-bar art-bar--iris" />
        <rect x="12" y="2" width="18" height="5" rx="2.5" className="art-bar art-bar--soft" />
        <rect x="-21" y="22" width="54" height="5" rx="2.5" className="art-bar art-bar--soft" />
      </g>

      {/* Правая карточка-заготовка */}
      <g transform="translate(174 62) rotate(8)">
        <rect x="-35" y="-25" width="86" height="60" rx="16" className="art-chip-bg art-dashed art-stroke-aqua" />
        <rect x="-21" y="-13" width="26" height="26" rx="8" className="art-icon-bg art-icon-bg--aqua" />
        <g transform="translate(-15.7 -7.7) scale(0.66)" className="art-glyph art-glyph--aqua">
          <PlugGlyph />
        </g>
        <rect x="12" y="-9" width="24" height="6" rx="3" className="art-bar art-bar--aqua" />
        <rect x="12" y="2" width="30" height="5" rx="2.5" className="art-bar art-bar--soft" />
        <rect x="-21" y="22" width="46" height="5" rx="2.5" className="art-bar art-bar--soft" />
      </g>

      {/* Центральная карточка с плюсом */}
      <g transform="translate(120 88)">
        <g className="art-float art-float--4">
          <ellipse cx="0" cy="39" rx="40" ry="8" className="art-hub-shadow" />
          <rect x="-44" y="-34" width="88" height="66" rx="18" className="art-chip-bg art-chip-bg--strong" />
          <rect x="-15" y="-24" width="30" height="30" rx="9.5" className="art-icon-bg art-icon-bg--lime" />
          <g transform="translate(-7.4 -16.4) scale(0.615)" className="art-glyph art-glyph--lime">
            <PlusGlyph />
          </g>
          <rect x="-22" y="13" width="44" height="5" rx="2.5" className="art-bar art-bar--lime" />
        </g>
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Empty installed illustration                                              */
/* -------------------------------------------------------------------------- */

export function EmptyInstalledArt() {
  return (
    <svg className="empty-art" viewBox="0 0 240 160" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ei-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" className="art-stop-halo-a" />
          <stop offset="0.6" className="art-stop-halo-b" />
          <stop offset="1" className="art-stop-halo-c" />
        </radialGradient>
      </defs>

      <circle cx="120" cy="82" r="72" fill="url(#ei-halo)" />
      <ellipse
        cx="120"
        cy="84"
        rx="104"
        ry="47"
        transform="rotate(-8 120 84)"
        className="art-orbit"
        strokeDasharray="3 7"
      />

      <g className="art-fill-lime" transform="translate(204 20) scale(0.56)">
        <path d={SPARKLE_PATH} />
      </g>
      <path d="M30 122h8M34 118v8" className="art-plus" />

      {/* Слот-порт */}
      <g transform="translate(94 82)">
        <ellipse cx="0" cy="49" rx="42" ry="8" className="art-hub-shadow" />
        <rect x="-43" y="-43" width="86" height="86" rx="24" className="art-chip-bg art-chip-bg--strong" />
        <rect x="-22" y="-16" width="44" height="32" rx="9" className="art-port-outline" strokeDasharray="4 4" />
        <path d="M-10 -6v12M0 -6v12M10 -6v12" className="art-port-pins" />
      </g>

      {/* Счётчик «0» */}
      <g transform="translate(56 46)">
        <circle r="13.5" className="art-chip-bg" />
        <text x="0" y="4.2" textAnchor="middle" className="art-badge-text">
          0
        </text>
      </g>

      {/* Отсоединённый штекер с кабелем */}
      <g transform="translate(187 80)">
        <g className="art-float art-float--2">
          <path d="M26 2C48 6 44 44 20 52C6 57 -4 64 -10 72" className="art-cable" />
          <rect x="-22" y="-19" width="48" height="38" rx="13" className="art-chip-bg" />
          <path d="M-22 -9h-13M-22 9h-13" className="art-prong" />
          <circle cx="8" cy="0" r="3.2" className="art-fill-aqua" />
        </g>
      </g>

      {/* Пунктир между портом и штекером */}
      <path d="M138 82h9" className="art-gap-line" strokeDasharray="2 4" />
    </svg>
  );
}
