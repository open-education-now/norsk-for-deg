/**
 * Gentle snowfall on the overview in winter (0.19.0): a few soft flakes behind the cards (only visible in the gaps
 * and at the edge), no interaction, hidden with „reduce motion“ (styles.css). Positions fixed per flake (no random
 * jumps on re-render).
 */
const FLAKES = Array.from({ length: 22 }, (_, i) => {
  // spread evenly, with fixed pseudo-random variation
  const r = (n: number): number => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: `${(i / 22) * 100 + r(1) * 4}%`,
    size: 4 + r(2) * 5,
    duration: 11 + r(3) * 10,
    delay: -r(4) * 20,
    drift: (r(5) - 0.5) * 60,
    opacity: 0.45 + r(6) * 0.4,
  };
});

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden data-testid="snowfall">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{ left: f.left, width: f.size, height: f.size, opacity: f.opacity, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px` }}
        />
      ))}
    </div>
  );
}
