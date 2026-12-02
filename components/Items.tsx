import type { ReactNode } from "react";
import type { ItemId } from "@/lib/items";
import { ITEM_IMAGES } from "@/lib/itemImages";

// The objects are drawn in the bright colours of a real school bag: the SOS palette stays on the interface around them.
const N = "#0E0868"; // outline
const W = "#FFFFFF";
const YELLOW = "#FFC83D";
const RED = "#EF4444";
const GREEN = "#34C38F";
const ORANGE = "#FF8A3D";
const PURPLE = "#8B5CF6";
const BLUE = "#2F80ED";
const PINK = "#FF8FAB";
const SKY = "#CFEFFC";
const s = { stroke: N, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// Crisp vector items. Used for small marks, for the gift moment, and as the fallback on the ticket.
const ART: Record<ItemId, ReactNode> = {
  pencil: (
    <g transform="rotate(35 60 60)" {...s}>
      <rect x="47" y="8" width="26" height="16" rx="6" fill={PINK} />
      <rect x="47" y="22" width="26" height="9" fill="#D5DCE4" />
      <rect x="47" y="31" width="26" height="49" fill={YELLOW} />
      <path d="M56 37 V74" stroke="#FFE59A" strokeWidth="5" />
      <path d="M47 80 L73 80 L60 108 Z" fill="#F6D9A8" />
      <path d="M55 97 L65 97 L60 108 Z" fill={N} />
    </g>
  ),
  pen: (
    <g transform="rotate(-35 60 60)" {...s}>
      <rect x="50" y="10" width="20" height="38" rx="8" fill={N} />
      <rect x="50" y="44" width="20" height="30" fill={BLUE} />
      <rect x="50" y="72" width="20" height="12" fill="#9CC8FF" />
      <path d="M50 84 L70 84 L63 106 L57 106 Z" fill="#E5E9EF" />
      <path d="M76 18 V44" fill="none" stroke={BLUE} />
    </g>
  ),
  pencilcase: (
    // A zipped pouch lying flat, with a ruler and a pencil sticking out of the open top.
    <g {...s}>
      <g transform="rotate(-14 66 58)">
        <rect x="57" y="10" width="18" height="54" rx="3" fill={GREEN} />
        <path d="M57 22 H65 M57 32 H68 M57 42 H65" strokeWidth="3" />
      </g>
      <g transform="rotate(16 92 58)">
        <path d="M84 28 L100 28 L92 9 Z" fill="#F6D9A8" />
        <path d="M89 16 L95 16 L92 9 Z" fill={N} strokeWidth="2" />
        <rect x="84" y="28" width="16" height="36" fill={YELLOW} />
      </g>
      <rect x="8" y="50" width="104" height="56" rx="18" fill={ORANGE} />
      <path d="M10 69 H110" strokeWidth="9" />
      <path d="M32 69 H104" stroke={W} strokeWidth="4" strokeDasharray="1 9" />
      <rect x="14" y="60" width="14" height="26" rx="6" fill={YELLOW} />
    </g>
  ),
  notebook: (
    <g {...s}>
      <rect x="30" y="14" width="66" height="92" rx="8" fill={GREEN} />
      <path d="M30 22 a8 8 0 0 1 8 -8 h8 v92 h-8 a8 8 0 0 1 -8 -8 Z" fill="#1F9D73" />
      <rect x="56" y="30" width="30" height="22" rx="4" fill={W} />
      <path d="M62 38 H80 M62 45 H74" strokeWidth="3" />
      <path d="M22 32 H38 M22 50 H38 M22 68 H38 M22 86 H38" />
    </g>
  ),
  book: (
    <g {...s}>
      <path d="M60 38 C46 27 26 27 9 33 V102 C26 96 46 96 60 106 C74 96 94 96 111 102 V33 C94 27 74 27 60 38 Z" fill={PURPLE} />
      <path d="M60 30 C48 20 30 20 17 25 V91 C30 86 48 86 60 96 Z" fill="#FFF7E0" />
      <path d="M60 30 C72 20 90 20 103 25 V91 C90 86 72 86 60 96 Z" fill={W} />
      <path d="M27 42 C35 39 43 39 51 42 M27 56 C35 53 43 53 51 56 M27 70 C35 67 43 67 51 70" fill="none" strokeWidth="3" />
      <path d="M69 42 C77 39 85 39 93 42 M69 56 C77 53 85 53 93 56" fill="none" strokeWidth="3" />
      <path d="M80 22 V46 L86 40 L92 46 V23" fill={RED} />
    </g>
  ),
  backpack: (
    <g {...s}>
      <path d="M46 30 C46 10 74 10 74 30" fill="none" />
      <rect x="24" y="26" width="72" height="82" rx="26" fill={RED} />
      <path d="M24 56 H96" />
      <rect x="37" y="66" width="46" height="30" rx="10" fill={YELLOW} />
      <rect x="54" y="74" width="12" height="9" rx="3" fill={W} />
      <rect x="52" y="38" width="16" height="10" rx="4" fill={SKY} />
    </g>
  ),
  bus: (
    <g {...s}>
      <rect x="8" y="30" width="104" height="56" rx="14" fill={YELLOW} />
      <rect x="18" y="40" width="20" height="20" rx="4" fill={SKY} />
      <rect x="44" y="40" width="20" height="20" rx="4" fill={SKY} />
      <rect x="70" y="40" width="30" height="20" rx="4" fill={SKY} />
      <path d="M8 70 H112" />
      <rect x="100" y="70" width="12" height="8" rx="3" fill={W} strokeWidth="3" />
      <rect x="8" y="70" width="8" height="8" rx="2" fill={RED} strokeWidth="3" />
      <circle cx="34" cy="90" r="12" fill={N} />
      <circle cx="86" cy="90" r="12" fill={N} />
      <circle cx="34" cy="90" r="4" fill="#CBD5E1" stroke="none" />
      <circle cx="86" cy="90" r="4" fill="#CBD5E1" stroke="none" />
    </g>
  ),
};

export function ItemIcon({ id, size = 40, title }: { id: ItemId; size?: number; title?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {ART[id]}
    </svg>
  );
}

/** Large item artwork for the ticket: an illustration when one is set, the vector item otherwise. */
export function ItemArt({ id, size = 120, title }: { id: ItemId; size?: number; title: string }) {
  const img = ITEM_IMAGES[id];
  if (img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`item-img${img.tile ? " is-tile" : ""}`} src={img.src} alt={title} style={{ height: size }} loading="eager" />;
  }
  return <ItemIcon id={id} size={size} title={title} />;
}
