const P: Record<string, string> = {
  sparkle: "M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2zm7 11l.9 2.6L22.5 16l-2.6.9L19 19.5l-.9-2.6L15.5 16l2.6-.9L19 13zM5 14l.9 2.6L8.5 17.5l-2.6.9L5 21l-.9-2.6L1.5 17.5l2.6-.9L5 14z",
  close: "M6 6l12 12M18 6L6 18",
  send: "M3 11.5L21 3l-8.5 18-2.2-7.3L3 11.5z",
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  grid: "M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z",
  chevron: "M6 9l6 6 6-6",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  alert: "M12 3l10 18H2L12 3zm0 7v5m0 3v.5",
  info: "M12 11v6m0-10v.5M12 22a10 10 0 100-20 10 10 0 000 20z",
  refresh: "M20 11a8 8 0 10-2.3 5.7M20 4v7h-7",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
  back: "M15 5l-7 7 7 7",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  devices: "M3 6h13v9H3zM1 19h17M19 9h3v10h-3z",
  mic: "M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3",
  camera: "M4 8h3l2-3h6l2 3h3v11H4V8zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
  pin: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  check: "M5 13l4 4 10-10",
  bell: "M6 16V11a6 6 0 0112 0v5l2 2H4l2-2zM10 21h4",
  history: "M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2",
  // glyphs for tiles
  ac: "M3 6h18v8H3zM7 17l-1 3M12 17v3M17 17l1 3M7 10h10",
  drop: "M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z",
  hammer: "M14 4l6 6-3 3-6-6 3-3zM11 7L4 14l3 3 7-7",
  roller: "M5 4h12v5H5zM17 6h3v6h-8v3M12 15v6",
  bug: "M9 9a3 3 0 016 0v7a3 3 0 01-6 0zM4 12h3M17 12h3M5 6l3 3M19 6l-3 3M5 19l3-3M19 19l-3-3",
  scissors: "M7 7a2 2 0 100-.1M7 17a2 2 0 100-.1M8.5 8.5L20 18M8.5 15.5L20 6",
  spa: "M12 3c2 3 5 4 5 8a5 5 0 01-10 0c0-4 3-5 5-8zM3 15c3 0 5 2 9 2s6-2 9-2",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 018 0v3M12 15v2",
  filter: "M7 3h10l-1 5H8L7 3zM8 8v10a2 2 0 002 2h4a2 2 0 002-2V8",
  washer: "M5 3h14v18H5zM5 7h14M12 19a4 4 0 100-8 4 4 0 000 8",
  sofa: "M4 11a2 2 0 012-2h12a2 2 0 012 2v5H4v-5zM3 16h18v3H3zM6 19v2M18 19v2",
  wall: "M3 5h18v14H3zM3 12h18M9 5v7M15 12v7",
  wrench: "M14.7 6.3a4 4 0 00-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 005.1-5.4L15 12l-3-3 2.7-2.7z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z",
  car: "M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v1.5M17 19v1.5",
  broom: "M15 3l6 6-5 2-3-3 2-5zM12 8L4 16l4 4 8-8",
  fridge: "M6 2h12v20H6zM6 10h12M9 5v2M9 13v3",
  stove: "M4 9h16v10H4zM8 13h.01M12 13h.01M16 13h.01M7 9V6M12 9V5M17 9V6",
  laptop: "M5 6h14v9H5zM2 19h20",
};
export default function Icon({ name, className = "w-5 h-5", fill = false, stroke = 1.8 }: { name: string; className?: string; fill?: boolean; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={fill ? 0 : stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] ?? P.wrench} />
    </svg>
  );
}
