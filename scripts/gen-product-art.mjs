import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "products");
fs.mkdirSync(outDir, { recursive: true });

function wrapSvg({ bg1, bg2, accent, label, body, w = 400, h = 420 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000000" flood-opacity="0.28"/>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <g filter="url(#shadow)">
    ${body}
  </g>
  <text x="24" y="${h - 22}" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="700" letter-spacing="1.5" fill="${accent}" opacity="0.85">${label}</text>
</svg>`;
}

const items = {
  "pc-tower.svg": wrapSvg({
    bg1: "#18181b", bg2: "#09090b", accent: "#f97316", label: "LIGA APEX RIG", h: 480,
    body: `<rect x="112" y="54" width="176" height="330" rx="18" fill="#1f2937" stroke="#3f3f46" stroke-width="3"/>
      <rect x="128" y="74" width="144" height="232" rx="10" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <circle cx="200" cy="140" r="38" fill="none" stroke="#f97316" stroke-width="6"/>
      <circle cx="200" cy="140" r="22" fill="#f97316" opacity="0.25"/>
      <circle cx="200" cy="240" r="38" fill="none" stroke="#a855f7" stroke-width="6"/>
      <circle cx="200" cy="240" r="22" fill="#a855f7" opacity="0.25"/>
      <rect x="132" y="324" width="136" height="40" rx="8" fill="#27272a"/>
      <circle cx="152" cy="344" r="5" fill="#22c55e"/>
      <rect x="168" cy="340" y="340" width="84" height="8" rx="4" fill="#52525b"/>`,
  }),
  "gpu-card.svg": wrapSvg({
    bg1: "#111827", bg2: "#030712", accent: "#a855f7", label: "RTX 4080 SUPER", h: 400,
    body: `<rect x="44" y="110" width="312" height="156" rx="16" fill="#1e293b" stroke="#475569" stroke-width="3"/>
      <rect x="58" y="124" width="284" height="128" rx="10" fill="#0f172a"/>
      <circle cx="118" cy="188" r="38" fill="#1e293b" stroke="#a855f7" stroke-width="3"/>
      <circle cx="200" cy="188" r="38" fill="#1e293b" stroke="#6366f1" stroke-width="3"/>
      <circle cx="282" cy="188" r="38" fill="#1e293b" stroke="#a855f7" stroke-width="3"/>
      <circle cx="118" cy="188" r="10" fill="#e2e8f0"/>
      <circle cx="200" cy="188" r="10" fill="#e2e8f0"/>
      <circle cx="282" cy="188" r="10" fill="#e2e8f0"/>
      <rect x="80" y="266" width="140" height="14" rx="3" fill="#eab308"/>`,
  }),
  "mech-keyboard.svg": wrapSvg({
    bg1: "#f4f4f5", bg2: "#e4e4e7", accent: "#ea580c", label: "KEYCHRON Q1 PRO", h: 440,
    body: `<rect x="42" y="130" width="316" height="156" rx="16" fill="#18181b" stroke="#3f3f46" stroke-width="3"/>
      <rect x="58" y="146" width="284" height="124" rx="8" fill="#27272a"/>
      <g fill="#f4f4f5">
        <rect x="68" y="156" width="24" height="20" rx="4" fill="#f97316"/>
        <rect x="98" y="156" width="24" height="20" rx="4"/>
        <rect x="128" y="156" width="24" height="20" rx="4"/>
        <rect x="158" y="156" width="24" height="20" rx="4"/>
        <rect x="188" y="156" width="24" height="20" rx="4"/>
        <rect x="218" y="156" width="24" height="20" rx="4"/>
        <rect x="248" y="156" width="24" height="20" rx="4"/>
        <rect x="278" y="156" width="24" height="20" rx="4"/>
        <circle cx="322" cy="166" r="11" fill="#f97316"/>
        <rect x="68" y="184" width="34" height="20" rx="4" fill="#52525b"/>
        <rect x="108" y="184" width="24" height="20" rx="4"/>
        <rect x="138" y="184" width="24" height="20" rx="4"/>
        <rect x="168" y="184" width="24" height="20" rx="4"/>
        <rect x="198" y="184" width="24" height="20" rx="4"/>
        <rect x="228" y="184" width="24" height="20" rx="4"/>
        <rect x="258" y="184" width="24" height="20" rx="4"/>
        <rect x="288" y="184" width="44" height="20" rx="4" fill="#52525b"/>
        <rect x="68" y="212" width="46" height="20" rx="4" fill="#52525b"/>
        <rect x="120" y="212" width="24" height="20" rx="4"/>
        <rect x="150" y="212" width="24" height="20" rx="4"/>
        <rect x="180" y="212" width="24" height="20" rx="4"/>
        <rect x="210" y="212" width="24" height="20" rx="4"/>
        <rect x="240" y="212" width="24" height="20" rx="4"/>
        <rect x="270" y="212" width="62" height="20" rx="4" fill="#f97316"/>
        <rect x="68" y="240" width="42" height="20" rx="4" fill="#52525b"/>
        <rect x="116" y="240" width="144" height="20" rx="4"/>
        <rect x="266" y="240" width="66" height="20" rx="4" fill="#52525b"/>
      </g>`,
  }),
  "wifi-router.svg": wrapSvg({
    bg1: "#18181b", bg2: "#09090b", accent: "#f97316", label: "WIFI 7 BE550", h: 400,
    body: `<path d="M126 110 L144 210 M170 90 L182 210 M230 90 L218 210 M274 110 L256 210" stroke="#3f3f46" stroke-width="10" stroke-linecap="round"/>
      <rect x="88" y="196" width="224" height="96" rx="18" fill="#27272a" stroke="#52525b" stroke-width="3"/>
      <rect x="108" y="220" width="184" height="10" rx="5" fill="#f97316"/>
      <circle cx="136" cy="256" r="5" fill="#22c55e"/>
      <circle cx="158" cy="256" r="5" fill="#22c55e"/>
      <circle cx="180" cy="256" r="5" fill="#38bdf8"/>
      <circle cx="202" cy="256" r="5" fill="#a855f7"/>`,
  }),
  "printer-tank.svg": wrapSvg({
    bg1: "#f8fafc", bg2: "#e2e8f0", accent: "#0f172a", label: "ECOTANK L3250", h: 460,
    body: `<rect x="74" y="106" width="252" height="178" rx="18" fill="#1e293b"/>
      <rect x="94" y="82" width="150" height="36" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="94" y="124" width="212" height="22" rx="6" fill="#0f172a"/>
      <rect x="242" y="168" width="66" height="94" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <rect x="252" y="182" width="10" height="66" rx="3" fill="#111827"/>
      <rect x="266" y="182" width="10" height="66" rx="3" fill="#06b6d4"/>
      <rect x="280" y="182" width="10" height="66" rx="3" fill="#ec4899"/>
      <rect x="294" y="182" width="10" height="66" rx="3" fill="#eab308"/>
      <rect x="100" y="218" width="124" height="44" rx="6" fill="#f1f5f9"/>`,
  }),
  "software-win.svg": wrapSvg({
    bg1: "#0f172a", bg2: "#1e1b4b", accent: "#38bdf8", label: "WINDOWS 11 PRO", h: 440,
    body: `<rect x="96" y="88" width="208" height="248" rx="20" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/>
      <g fill="#38bdf8">
        <rect x="148" y="138" width="48" height="48" rx="6"/>
        <rect x="204" y="138" width="48" height="48" rx="6"/>
        <rect x="148" y="194" width="48" height="48" rx="6"/>
        <rect x="204" y="194" width="48" height="48" rx="6"/>
      </g>
      <rect x="130" y="274" width="140" height="24" rx="12" fill="#0ea5e9" opacity="0.25"/>
      <text x="200" y="291" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e0f2fe">RETAIL KEY</text>`,
  }),
  "nvme-ssd.svg": wrapSvg({
    bg1: "#18181b", bg2: "#09090b", accent: "#f97316", label: "990 PRO 2TB NVME", h: 400,
    body: `<rect x="76" y="148" width="248" height="92" rx="10" fill="#09090b" stroke="#52525b" stroke-width="3"/>
      <rect x="108" y="160" width="148" height="68" rx="6" fill="#27272a"/>
      <rect x="118" y="172" width="128" height="14" rx="4" fill="#f97316"/>
      <rect x="118" y="196" width="84" height="10" rx="3" fill="#a1a1aa"/>
      <rect x="268" y="166" width="42" height="56" rx="4" fill="#eab308"/>`,
  }),
  "pro-mouse.svg": wrapSvg({
    bg1: "#f4f4f5", bg2: "#d4d4d8", accent: "#18181b", label: "MX MASTER 3S", h: 460,
    body: `<path d="M138 140 C138 96, 262 96, 262 140 L268 276 C268 332, 132 332, 132 276 Z" fill="#18181b" stroke="#3f3f46" stroke-width="3"/>
      <line x1="200" y1="108" x2="200" y2="188" stroke="#3f3f46" stroke-width="3"/>
      <rect x="192" y="132" width="16" height="36" rx="8" fill="#a1a1aa"/>
      <rect x="122" y="200" width="18" height="44" rx="6" fill="#f97316"/>`,
  }),
  "mini-pc.svg": wrapSvg({
    bg1: "#f8fafc", bg2: "#e2e8f0", accent: "#0f172a", label: "MAC MINI M4", h: 400,
    body: `<rect x="86" y="132" width="228" height="128" rx="28" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
      <rect x="86" y="220" width="228" height="40" rx="18" fill="#cbd5e1"/>
      <circle cx="134" cy="240" r="6" fill="#0f172a"/>
      <rect x="158" y="236" width="18" height="8" rx="4" fill="#475569"/>
      <rect x="184" y="236" width="18" height="8" rx="4" fill="#475569"/>
      <circle cx="274" cy="240" r="4" fill="#22c55e"/>`,
  }),
  "network-switch.svg": wrapSvg({
    bg1: "#0f172a", bg2: "#020617", accent: "#38bdf8", label: "UNIFI LITE 8 POE", h: 440,
    body: `<rect x="52" y="150" width="296" height="96" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
      <g fill="#0f172a">
        <rect x="74" y="182" width="22" height="22" rx="3"/>
        <rect x="104" y="182" width="22" height="22" rx="3"/>
        <rect x="134" y="182" width="22" height="22" rx="3"/>
        <rect x="164" y="182" width="22" height="22" rx="3"/>
        <rect x="206" y="182" width="22" height="22" rx="3"/>
        <rect x="236" y="182" width="22" height="22" rx="3"/>
        <rect x="266" y="182" width="22" height="22" rx="3"/>
        <rect x="296" y="182" width="22" height="22" rx="3"/>
      </g>
      <rect x="74" y="170" width="112" height="5" rx="2.5" fill="#f97316"/>
      <circle cx="322" cy="166" r="5" fill="#38bdf8"/>`,
  }),
  "software-office.svg": wrapSvg({
    bg1: "#18181b", bg2: "#2e1065", accent: "#c084fc", label: "MICROSOFT 365", h: 400,
    body: `<rect x="96" y="88" width="208" height="232" rx="20" fill="#1e1b4b" stroke="#c084fc" stroke-width="3"/>
      <rect x="132" y="132" width="136" height="92" rx="14" fill="#a855f7"/>
      <rect x="150" y="152" width="60" height="10" rx="5" fill="#ffffff"/>
      <rect x="150" y="172" width="96" height="10" rx="5" fill="#e9d5ff"/>
      <rect x="150" y="192" width="76" height="10" rx="5" fill="#e9d5ff"/>
      <text x="200" y="274" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#f3e8ff">6 USERS · 1 YEAR</text>`,
  }),
  "laser-printer.svg": wrapSvg({
    bg1: "#f4f4f5", bg2: "#e4e4e7", accent: "#f97316", label: "HP LASERJET PRO", h: 440,
    body: `<rect x="74" y="128" width="252" height="164" rx="18" fill="#ffffff" stroke="#d4d4d8" stroke-width="3"/>
      <rect x="104" y="96" width="192" height="44" rx="8" fill="#27272a"/>
      <rect x="108" y="218" width="184" height="52" rx="8" fill="#e4e4e7"/>
      <rect x="242" y="148" width="60" height="24" rx="6" fill="#18181b"/>
      <circle cx="256" cy="160" r="4" fill="#f97316"/>`,
  }),
  "ram-kit.svg": wrapSvg({
    bg1: "#18181b", bg2: "#09090b", accent: "#a855f7", label: "DDR5-6000 32GB", h: 460,
    body: `<rect x="104" y="88" width="84" height="268" rx="10" fill="#27272a" stroke="#52525b" stroke-width="3"/>
      <rect x="212" y="88" width="84" height="268" rx="10" fill="#27272a" stroke="#52525b" stroke-width="3"/>
      <rect x="112" y="96" width="68" height="14" rx="5" fill="#a855f7"/>
      <rect x="220" y="96" width="68" height="14" rx="5" fill="#f97316"/>
      <rect x="118" y="140" width="56" height="180" rx="6" fill="#18181b"/>
      <rect x="226" y="140" width="56" height="180" rx="6" fill="#18181b"/>`,
  }),
  "gaming-monitor.svg": wrapSvg({
    bg1: "#09090b", bg2: "#18181b", accent: "#f97316", label: "27\" QHD 180HZ", h: 400,
    body: `<rect x="46" y="80" width="308" height="186" rx="14" fill="#09090b" stroke="#3f3f46" stroke-width="4"/>
      <rect x="58" y="92" width="284" height="162" rx="8" fill="linear-gradient(#f97316,#7c3aed)"/>
      <rect x="58" y="92" width="284" height="162" rx="8" fill="#1e1b4b"/>
      <polygon points="90,234 180,124 256,196 314,132 332,234" fill="#f97316" opacity="0.75"/>
      <rect x="184" y="266" width="32" height="44" fill="#52525b"/>
      <rect x="132" y="304" width="136" height="14" rx="7" fill="#3f3f46"/>`,
  }),
  "software-sec.svg": wrapSvg({
    bg1: "#064e3b", bg2: "#022c22", accent: "#34d399", label: "KASPERSKY PLUS", h: 400,
    body: `<path d="M200 84 L290 120 L290 198 C290 256 248 298 200 320 C152 298 110 256 110 198 L110 120 Z" fill="#065f46" stroke="#34d399" stroke-width="4"/>
      <path d="M168 202 L192 226 L238 172" fill="none" stroke="#ecfdf5" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,
  }),
};

for (const [name, svg] of Object.entries(items)) {
  fs.writeFileSync(path.join(outDir, name), svg, "utf8");
}
console.log(`Generated ${Object.keys(items).length} product visuals.`);
