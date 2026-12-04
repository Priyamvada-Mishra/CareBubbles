/** Shared CareBubbles SVG illustrations extracted from Stitch designs */

/** The CareBubbles logo mark — hospital cross with bubble accents */
export function CBLogo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="22" cy="22" r="19" fill="#C9E9D8" stroke="#A8DCD5" strokeWidth="1.5" />
      <circle cx="35" cy="9"  r="5.5" fill="#C8E7F9" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="9"  cy="34" r="4"   fill="#FFF0B5" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="36" cy="35" r="2.5" fill="#F6D5E6" />
      <rect x="19" y="12" width="6"  height="20" rx="3" fill="#345E5A" />
      <rect x="12" y="19" width="20" height="6"  rx="3" fill="#345E5A" />
    </svg>
  );
}

/** Bottom sidebar puppet doctor widget */
export function CBSidebarDoctor() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="22" cy="22" r="20" fill="#C9E9D8" opacity="0.6" />
      <path d="M12 38C12 32 16 29 22 29C28 29 32 32 32 38H12Z" fill="#A8DCD5" />
      <path d="M17 30C17 34 20 36 22 36C24 36 27 34 27 30" stroke="#345E5A" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="22" cy="36" r="2" fill="#FFF0B5" stroke="#345E5A" strokeWidth="1.2" />
      <circle cx="22" cy="20" r="9.5" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5" />
      <circle cx="22" cy="11.5" r="3" fill="#C8E7F9" stroke="#345E5A" strokeWidth="1.2" />
      <circle cx="18.8" cy="19.5" r="1.3" fill="#345E5A" />
      <circle cx="25.2" cy="19.5" r="1.3" fill="#345E5A" />
      <circle cx="16.5" cy="21.8" r="1.7" fill="#F6B7AE" opacity="0.65" />
      <circle cx="27.5" cy="21.8" r="1.7" fill="#F6B7AE" opacity="0.65" />
      <path d="M19.5 23.5C20.5 24.8 23.5 24.8 24.5 23.5" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Floating background bubble cluster — upper right */
export function CBBubblesTopRight() {
  return (
    <svg className="absolute -top-4 right-2 w-80 h-80 opacity-80 animate-cb-float pointer-events-none" viewBox="0 0 300 300" fill="none" aria-hidden="true">
      <circle cx="215" cy="82"  r="54" fill="#C8E7F9" fillOpacity="0.38" stroke="#A8DCD5" strokeWidth="1.5" strokeOpacity="0.6" />
      <path d="M182 54C192 41 212 36 228 42" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
      <circle cx="242" cy="54" r="4" fill="#FFFFFF" opacity="0.85" />
      <circle cx="132" cy="64" r="28" fill="#C9E9D8" fillOpacity="0.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <ellipse cx="268" cy="175" rx="16" ry="20" fill="#F6D5E6" fillOpacity="0.65" />
      <path d="M268 195C266 205 271 214 267 224" stroke="#A8DCD5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M168 128L170 122L172 128L178 130L172 132L170 138L168 132L162 130Z" fill="#FFF0B5" />
      <circle cx="96" cy="116" r="10" fill="#DDD5F7" fillOpacity="0.55" />
      <path d="M196 164C196 160.5 201 159.5 202.5 162.5C204 159.5 209 160.5 209 164C209 168.5 202.5 172 202.5 172C202.5 172 196 168.5 196 164Z" fill="#F6B7AE" fillOpacity="0.7" />
    </svg>
  );
}

/** Floating cloud + bubbles — mid left */
export function CBBubblesMidLeft() {
  return (
    <svg className="absolute top-80 -left-10 w-72 h-72 opacity-75 animate-cb-drift pointer-events-none" viewBox="0 0 260 260" fill="none" aria-hidden="true">
      <path d="M10 180C55 150 95 205 145 175C180 155 205 170 230 155" stroke="#DDD5F7" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      <circle cx="72"  cy="108" r="32" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="106" cy="114" r="24" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="46"  cy="118" r="22" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="148" cy="68"  r="24" fill="#DDD5F7" fillOpacity="0.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="182" cy="112" r="14" fill="#FFD8C8" fillOpacity="0.65" />
      <circle cx="96"  cy="48"  r="9"  fill="#FFF0B5" fillOpacity="0.85" />
      <path d="M188 52L190 47L192 52L197 54L192 56L190 61L188 56L183 54Z" fill="#A8DCD5" />
    </svg>
  );
}

/** Bottom left bubbles + hearts */
export function CBBubblesBottomLeft() {
  return (
    <svg className="absolute bottom-12 left-8 w-72 h-64 opacity-75 pointer-events-none" viewBox="0 0 260 240" fill="none" aria-hidden="true">
      <circle cx="88"  cy="144" r="44" fill="#C9E9D8" fillOpacity="0.45" stroke="#A8DCD5" strokeWidth="1.2" strokeOpacity="0.5" />
      <path d="M64 120C74 109 88 106 102 111" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      <circle cx="154" cy="96"  r="24" fill="#FFF0B5" fillOpacity="0.6" />
      <circle cx="164" cy="172" r="15" fill="#C8E7F9" fillOpacity="0.65" />
      <path d="M46 82C46 78.5 51 77.5 52.5 80.5C54 77.5 59 78.5 59 82C59 86.5 52.5 90 52.5 90C52.5 90 46 86.5 46 82Z" fill="#F6B7AE" fillOpacity="0.65" />
    </svg>
  );
}

/** Sidebar decorative SVG — tiny bubble cluster at top right of sidebar */
export function CBSidebarBubbles() {
  return (
    <svg className="pointer-events-none absolute top-28 -right-6 w-28 h-28 opacity-45" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="56" cy="48" r="28" fill="#C8E7F9" opacity="0.5" />
      <path d="M40 32C46 26 56 24 64 28" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="26" cy="76" r="10" fill="#FFF0B5" opacity="0.7" />
    </svg>
  );
}

/** Hero banner cloud/bubble accent (bottom-right inside hero) */
export function CBHeroBubbles() {
  return (
    <svg className="pointer-events-none absolute -right-6 -bottom-6 w-64 h-36 opacity-75" viewBox="0 0 260 140" fill="none" aria-hidden="true">
      <circle cx="56"  cy="42"  r="14" fill="#FFF0B5" fillOpacity="0.75" />
      <circle cx="96"  cy="24"  r="8"  fill="#F6D5E6" fillOpacity="0.85" />
      <circle cx="168" cy="102" r="42" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="130" cy="112" r="30" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="206" cy="110" r="32" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="160" cy="96"  r="1.6" fill="#345E5A" />
      <circle cx="174" cy="96"  r="1.6" fill="#345E5A" />
      <path d="M163 101C165 103.5 169 103.5 171 101" stroke="#345E5A" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="155" cy="99"  r="2"  fill="#F6B7AE" opacity="0.65" />
      <circle cx="179" cy="99"  r="2"  fill="#F6B7AE" opacity="0.65" />
    </svg>
  );
}
