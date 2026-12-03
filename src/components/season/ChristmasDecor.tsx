/**
 * Decorations for the Christmas theme (see src/lib/season.ts). They're drawn in code, with no images, and are
 * hidden from screen readers. People who prefer reduced motion see them without movement.
 */

const BULBS = ["#d4313d", "#e8b54a", "#2f9e5a", "#cfe3f7"];

/** A string of fairy lights that hangs from the bottom of the header. */
export function FairyLights() {
  return (
    <div aria-hidden className="xmas-lights pointer-events-none absolute inset-x-0 top-full z-10 flex h-7 overflow-hidden">
      {Array.from({ length: 40 }, (_, i) => (
        <svg key={i} viewBox="0 0 64 28" className="h-7 w-16 shrink-0" preserveAspectRatio="none">
          <path d="M0 2 Q32 15 64 2" fill="none" stroke="#24382d" strokeWidth="1.2" />
          <rect x="29.3" y="7.6" width="5.4" height="4" rx="1" fill="#3b4a40" />
          <ellipse className="xmas-bulb" cx="32" cy="17" rx="4.2" ry="6.2" fill={BULBS[i % BULBS.length]} style={{ animationDelay: `${(i * 0.37) % 2.4}s` }} />
        </svg>
      ))}
    </div>
  );
}

/** A light fall of snow over the page. It sits behind the header, menus and basket. */
export function Snowfall({ count = 28 }: { count?: number }) {
  // Fixed positions, so the server and browser draw the same thing.
  const flakes = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
    return {
      left: `${(r(1) * 100).toFixed(2)}%`,
      size: 4 + Math.round(r(2) * 6),
      duration: 11 + r(3) * 12,
      delay: -r(4) * 20,
      drift: Math.round((r(5) - 0.5) * 80),
    };
  });
  return (
    <div aria-hidden className="xmas-snow pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            animationDuration: `${f.duration.toFixed(1)}s`,
            animationDelay: `${f.delay.toFixed(1)}s`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/** A soft wavy edge of snow, for the top of dark or tinted panels. */
export function SnowEdge({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 28" preserveAspectRatio="none" className={className}>
      <path
        d="M0 0h1440v10c-40 10-80 14-120 8s-70 8-110 10-60-12-100-10-80 16-130 12-70-12-120-10-80 14-130 12-60-10-110-8-90 14-140 12-70-12-120-10-80 12-120 10S70 16 0 12z"
        fill="#fff"
      />
    </svg>
  );
}

/** A sprig of holly, for small headings. */
export function Holly({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 24" className={className}>
      <path d="M15 12C11 5 5 6 2 3c1 4-1 6 1 9 2 2 5 1 7 3 1-2 3-2 5-3z" fill="#2f7d4f" />
      <path d="M17 12c4-7 10-6 13-9-1 4 1 6-1 9-2 2-5 1-7 3-1-2-3-2-5-3z" fill="#24683f" />
      <circle cx="13.5" cy="15.5" r="3" fill="#d4313d" />
      <circle cx="18.5" cy="15.5" r="3" fill="#b8232f" />
      <circle cx="16" cy="11.5" r="3" fill="#e0404b" />
    </svg>
  );
}

/** A small decorated Christmas tree. */
export function ChristmasTree({ className, lights = true }: { className?: string; lights?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 40 48" className={className}>
      <rect x="17" y="39" width="6" height="7" rx="1" fill="#7a4a2a" />
      <path d="M20 6 31 20h-5l8 10h-6l8 10H4l8-10H6l8-10H9z" fill="#1f7a4c" />
      <path d="M20 6 31 20h-5l8 10h-6l8 10H20z" fill="#17643d" />
      {lights && (
        <g>
          <circle cx="16" cy="19" r="1.7" fill="#e8b54a" />
          <circle cx="24" cy="24" r="1.7" fill="#d4313d" />
          <circle cx="13" cy="30" r="1.7" fill="#cfe3f7" />
          <circle cx="27" cy="33" r="1.7" fill="#e8b54a" />
          <circle cx="19" cy="36" r="1.7" fill="#d4313d" />
          <circle cx="11" cy="38" r="1.5" fill="#e8b54a" />
          <circle cx="30" cy="39" r="1.5" fill="#cfe3f7" />
        </g>
      )}
      <path d="m20 0 1.8 3.7 4 .5-3 2.8.8 4L20 9l-3.6 2 .8-4-3-2.8 4-.5z" fill="#f0c24f" />
    </svg>
  );
}
