function svgToDataUri(svgBody) {
  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">${svgBody}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(fullSvg)}`;
}

export const TEAM_AVATAR_PRESETS = [
  {
    id: 'forge-hex',
    label: 'Forge Hex',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#101812"/>
      <circle cx="32" cy="32" r="26" fill="#314504" fill-opacity="0.35"/>
      <polygon points="32,10 51,21 51,43 32,54 13,43 13,21" stroke="#C6F45B" stroke-width="2.5" fill="#151E17"/>
      <polygon points="32,19 43,25.5 43,38.5 32,45 21,38.5 21,25.5" fill="#A8D83E" fill-opacity="0.25" stroke="#A8D83E" stroke-width="1.5"/>
      <circle cx="32" cy="32" r="4.5" fill="#C6F45B"/>
    `),
  },
  {
    id: 'neural-mesh',
    label: 'Neural Mesh',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#0B100D"/>
      <path d="M18 20L32 14L46 20L40 42L24 42Z" stroke="#669112" stroke-width="2" fill="#151E17"/>
      <path d="M18 20L40 42M46 20L24 42M32 14V48" stroke="#A8D83E" stroke-width="1.75"/>
      <circle cx="32" cy="14" r="3.5" fill="#C6F45B"/>
      <circle cx="18" cy="20" r="3" fill="#C6F45B"/>
      <circle cx="46" cy="20" r="3" fill="#C6F45B"/>
      <circle cx="24" cy="42" r="3" fill="#A8D83E"/>
      <circle cx="40" cy="42" r="3" fill="#A8D83E"/>
      <circle cx="32" cy="48" r="3.5" fill="#F5F7F2"/>
    `),
  },
  {
    id: 'byte-prism',
    label: 'Byte Prism',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#101812"/>
      <polygon points="32,10 52,46 12,46" fill="#314504" fill-opacity="0.55" stroke="#C6F45B" stroke-width="2.2"/>
      <polygon points="32,20 44,42 20,42" fill="#C6F45B" fill-opacity="0.22" stroke="#A8D83E" stroke-width="1.5"/>
      <line x1="32" y1="10" x2="32" y2="46" stroke="#F5F7F2" stroke-opacity="0.65" stroke-width="1.5"/>
      <circle cx="32" cy="34" r="3.5" fill="#C6F45B"/>
    `),
  },
  {
    id: 'orbit-core',
    label: 'Orbit Core',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#0B100D"/>
      <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(-30 32 32)" stroke="#A8D83E" stroke-width="2"/>
      <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(30 32 32)" stroke="#C6F45B" stroke-width="2"/>
      <circle cx="32" cy="32" r="7" fill="#314504" stroke="#C6F45B" stroke-width="2"/>
      <circle cx="32" cy="32" r="2.8" fill="#F5F7F2"/>
    `),
  },
  {
    id: 'cyber-shield',
    label: 'Cyber Shield',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#101812"/>
      <path d="M32 10L50 17V31C50 42.5 42.2 50.5 32 54C21.8 50.5 14 42.5 14 31V17L32 10Z" fill="#151E17" stroke="#C6F45B" stroke-width="2.2"/>
      <path d="M25 32L30 37L40 25" stroke="#C6F45B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'pulse-grid',
    label: 'Pulse Grid',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#0B100D"/>
      <rect x="14" y="14" width="14" height="14" rx="4" fill="#C6F45B"/>
      <rect x="36" y="14" width="14" height="14" rx="4" fill="#314504" stroke="#A8D83E" stroke-width="1.8"/>
      <rect x="14" y="36" width="14" height="14" rx="4" fill="#314504" stroke="#A8D83E" stroke-width="1.8"/>
      <rect x="36" y="36" width="14" height="14" rx="4" fill="#A8D83E"/>
      <circle cx="32" cy="32" r="4" fill="#F5F7F2"/>
    `),
  },
  {
    id: 'apex-cube',
    label: 'Apex Cube',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#101812"/>
      <polygon points="32,12 50,22 32,32 14,22" fill="#C6F45B" fill-opacity="0.85"/>
      <polygon points="14,22 32,32 32,52 14,42" fill="#669112" stroke="#101812" stroke-width="1"/>
      <polygon points="50,22 32,32 32,52 50,42" fill="#314504" stroke="#A8D83E" stroke-width="1"/>
    `),
  },
  {
    id: 'vector-spark',
    label: 'Vector Spark',
    src: svgToDataUri(`
      <rect width="64" height="64" rx="14" fill="#0B100D"/>
      <circle cx="32" cy="32" r="20" stroke="#314504" stroke-width="2" fill="#151E17"/>
      <path d="M35 14L20 34H31L29 50L44 30H33L35 14Z" fill="#C6F45B" stroke="#F5F7F2" stroke-opacity="0.5" stroke-width="1"/>
    `),
  },
];
