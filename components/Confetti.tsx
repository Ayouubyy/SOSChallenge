// A short burst of paper pieces, drawn with CSS only. Decorative: hidden from screen readers,
// and invisible when the person asked for reduced motion.

const COLORS = ["#FFC83D", "#EF4444", "#34C38F", "#FF8A3D", "#8B5CF6", "#00AEEF", "#FF8FAB"];

// Fixed values (no randomness at render time): the same burst on the server and in the browser.
const PIECES = Array.from({ length: 28 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.117;
  const rx = a - Math.floor(a); // 0..1
  const ry = b - Math.floor(b);
  return {
    x: Math.round((rx * 2 - 1) * 100) / 100, // -1..1
    y: Math.round((0.25 + ry * 0.75) * 100) / 100, // 0.25..1
    r: Math.round((rx - 0.5) * 900),
    d: Math.round(ry * 18) / 100, // 0..0.18 s
    w: 7 + (i % 3) * 2,
    h: 10 + (i % 4) * 2,
    round: i % 5 === 0,
  };
});

export default function Confetti({ delay = 0, spread = 150, fall = 260 }: { delay?: number; spread?: number; fall?: number }) {
  return (
    <span className="confetti" aria-hidden="true">
      {PIECES.map((p, i) => (
        <i
          key={i}
          style={{
            ["--x" as string]: `${p.x * spread}px`,
            ["--y" as string]: `${p.y * fall}px`,
            ["--r" as string]: `${p.r}deg`,
            ["--d" as string]: `${delay + p.d}s`,
            width: p.w,
            height: p.round ? p.w : p.h,
            borderRadius: p.round ? "50%" : 2,
            background: COLORS[i % COLORS.length],
          }}
        />
      ))}
    </span>
  );
}
