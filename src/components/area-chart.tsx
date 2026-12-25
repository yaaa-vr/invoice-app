type Point = { label: string; value: number; display: string };

export default function AreaChart({ points }: { points: Point[] }) {
  const W = 600;
  const H = 200;
  const padTop = 28;
  const padBottom = 8;
  const n = points.length;
  const max = Math.max(...points.map((p) => p.value), 1);

  const xs = points.map((_, i) => ((i + 0.5) / n) * W);
  const ys = points.map(
    (p) => H - padBottom - (p.value / max) * (H - padTop - padBottom)
  );

  // Smooth curve: each segment bends through the midpoint between two points
  let line = `M 0 ${ys[0]} L ${xs[0]} ${ys[0]}`;
  for (let i = 1; i < n; i++) {
    const mx = (xs[i - 1] + xs[i]) / 2;
    line += ` C ${mx} ${ys[i - 1]}, ${mx} ${ys[i]}, ${xs[i]} ${ys[i]}`;
  }
  line += ` L ${W} ${ys[n - 1]}`;
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;

  const best = points.findIndex((p) => p.value === max && p.value > 0);

  return (
    <div>
      <div className="relative h-44">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Income over the last months"
        >
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7bc49a" stopOpacity="0.55" />
              <stop offset="1" stopColor="#7bc49a" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#areaFill)" />
          <path
            d={line}
            fill="none"
            stroke="#9bd8b3"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {points.map((p, i) => (
          <span
            key={p.label + i}
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#9bd8b3] bg-sidebar"
            style={{
              left: `${(xs[i] / W) * 100}%`,
              top: `${(ys[i] / H) * 100}%`,
            }}
          />
        ))}

        {best >= 0 && (
          <span
            className="absolute -translate-x-1/2 -translate-y-[170%] whitespace-nowrap rounded-lg border border-white/20 bg-sidebar px-2 py-1 text-xs text-white"
            style={{
              left: `${(xs[best] / W) * 100}%`,
              top: `${(ys[best] / H) * 100}%`,
            }}
          >
            {points[best].display}
          </span>
        )}
      </div>

      <div
        className="mt-2 grid text-center text-xs text-sidebar-text"
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
      >
        {points.map((p, i) => (
          <span key={p.label + i}>{p.label}</span>
        ))}
      </div>
    </div>
  );
}