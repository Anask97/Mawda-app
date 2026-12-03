import React, { useMemo } from 'react';

// A living, moonlit garden. One bloom per evening the couple played together.
// It never wilts: when evenings are missed it simply *rests* (buds close,
// mist drifts in) and wakes again the moment they return.

const BLOOM_COLORS = {
  guess: ['#f0d08a', '#c99a3e'],
  quickfire: ['#f6c3ae', '#d98c70'],
  scenario: ['#d9c8ef', '#a58bc9'],
  memory: ['#f8eed6', '#d8c08c'],
  appreciation: ['#f2b3b9', '#cf7d87'],
  dua: ['#d7efe4', '#8cc3ab'],
};

function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

// Golden-angle spiral → evenly spread positions in the canopy, center-out.
function canopyPoints(n) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const r = seeded(11);
  for (let i = 0; i < n; i++) {
    const k = i + 1;
    const rad = Math.sqrt(k / (n + 1));
    const a = k * golden;
    pts.push({
      x: 200 + Math.cos(a) * rad * 138 + (r() - 0.5) * 8,
      y: 196 + Math.sin(a) * rad * 96 + (r() - 0.5) * 8,
      rot: r() * 360, s: 0.85 + r() * 0.3, d: r() * 4,
    });
  }
  return pts;
}
// Fixed, seeded order so blooms spread across the canopy (and never move once placed).
const SLOTS = (() => {
  const pts = canopyPoints(160);
  const r = seeded(29);
  const out = [];
  for (const [a, b] of [[0, 36], [36, 90], [90, 160]]) {
    const band = pts.slice(a, b);
    for (let i = band.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [band[i], band[j]] = [band[j], band[i]]; }
    out.push(...band);
  }
  return out;
})();

function Flower({ x, y, s, rot, colors, closed, delay, onClick, isNew, label }) {
  const [light, deep] = colors;
  return (
    <g
      className={`bloom ${isNew ? 'bloom-new' : ''} ${onClick ? 'bloom-tap' : ''}`}
      transform={`translate(${x} ${y})`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={label}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => onClick && (e.key === 'Enter' || e.key === ' ') && onClick()}
    >
      <g className="bloom-bob" style={{ animationDelay: `${delay}s` }}>
        <g transform={`scale(${s}) rotate(${rot})`}>
          <circle r="16" fill="transparent" />
          {closed ? (
            <>
              <ellipse rx="4.2" ry="6.5" fill={deep} opacity="0.85" />
              <ellipse rx="2.4" ry="5" fill={light} opacity="0.9" />
            </>
          ) : (
            <>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} rx="4.6" ry="7.6" cy="-6.2" fill={light} stroke={deep} strokeWidth="0.6" transform={`rotate(${a})`} />
              ))}
              <circle r="3.4" fill={deep} />
              <circle r="1.6" fill="#fff6dc" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

export default function Garden({ blooms = [], state = 'growing', names = [], onBloomTap, compact = false, newestId, labelFor }) {
  const resting = state === 'resting';
  const total = blooms.length;
  const growth = Math.min(1, total / 28);
  const scale = state === 'seedling' ? 0.32 : 0.64 + 0.36 * growth;
  const flowerScale = 1.45 - 0.45 * growth;

  const leaves = useMemo(() => {
    const r = seeded(3);
    const n = 9 + Math.round(growth * 16);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + r();
      const d = 0.35 + r() * 0.65;
      return { x: 200 + Math.cos(a) * 120 * d, y: 200 + Math.sin(a) * 80 * d, rx: 34 + r() * 26, ry: 26 + r() * 18, o: 0.55 + r() * 0.35, tone: i % 3 };
    });
  }, [growth]);

  const fireflies = useMemo(() => {
    const r = seeded(5);
    return Array.from({ length: 9 }, () => ({ x: 40 + r() * 320, y: 140 + r() * 260, d: r() * 6, dur: 5 + r() * 5 }));
  }, []);

  return (
    <div className={`garden ${resting ? 'garden-resting' : ''} ${compact ? 'garden-compact' : ''}`}>
      <svg viewBox={compact ? '10 150 380 300' : '0 0 400 470'} preserveAspectRatio={compact ? 'xMidYMid slice' : 'xMidYMid meet'} className="garden-svg" role="img" aria-label="garden">
        <defs>
          <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081f18" />
            <stop offset="60%" stopColor="#0f3a2c" />
            <stop offset="100%" stopColor="#174a39" />
          </linearGradient>
          <radialGradient id="gGlow" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#f3dfa6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f3dfa6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f5a44" />
            <stop offset="100%" stopColor="#0d3326" />
          </linearGradient>
          <linearGradient id="gTrunk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4a3423" />
            <stop offset="55%" stopColor="#6b4b31" />
            <stop offset="100%" stopColor="#3d2a1c" />
          </linearGradient>
          <radialGradient id="gFly"><stop offset="0%" stopColor="#fff2c2" /><stop offset="100%" stopColor="#f0d48a" stopOpacity="0" /></radialGradient>
        </defs>

        {!compact && <rect width="400" height="470" fill="url(#gSky)" />}
        {!compact && <rect width="400" height="470" fill="url(#gGlow)" />}
        {/* moon */}
        {!compact && <g className="garden-moon" transform="translate(326 64)">
          <circle r="40" fill="#f3e3b5" opacity="0.12" />
          <circle r="26" fill="#f3e3b5" opacity="0.14" />
          <path d="M6 -20a20 20 0 1 0 14 30A16 16 0 1 1 6 -20z" fill="#f2deaa" />
        </g>}
        {resting && !compact && (
          <g className="garden-cloud">
            <ellipse cx="318" cy="76" rx="44" ry="13" fill="#2b5546" opacity="0.85" />
            <ellipse cx="342" cy="68" rx="26" ry="11" fill="#33604f" opacity="0.8" />
          </g>
        )}
        {/* stars */}
        {!compact && Array.from({ length: 26 }, (_, i) => {
          const r = seeded(100 + i);
          return <circle key={i} className="garden-star" cx={r() * 400} cy={r() * 150} r={0.6 + r() * 1.1} fill="#f6ecd0" style={{ animationDelay: `${r() * 5}s` }} />;
        })}

        {/* hills */}
        <path d="M0 400 Q100 360 200 382 T400 372 V470 H0z" fill="#123f30" />
        <path d="M0 420 Q120 392 210 410 T400 404 V470 H0z" fill="url(#gHill)" />

        {/* the tree */}
        <g className="garden-tree" style={{ transformOrigin: '200px 430px', transform: `scale(${scale})` }}>
          {state === 'seedling' ? (
            <g>
              <path d="M200 430 C200 400 198 380 200 350" stroke="#5f8d63" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M200 372 C178 360 168 340 172 326 C190 330 200 348 200 372z" fill="#7fb07c" />
              <path d="M200 360 C222 346 236 330 232 314 C212 318 200 336 200 360z" fill="#8fc08a" />
            </g>
          ) : (
            <>
              <path d="M188 432 C192 380 186 330 196 262 L206 262 C214 330 210 380 214 432z" fill="url(#gTrunk)" />
              <g stroke="#5a3f2a" strokeWidth="7" fill="none" strokeLinecap="round">
                <path d="M199 300 C170 270 130 260 96 236" />
                <path d="M203 292 C236 262 276 254 306 228" />
                <path d="M200 270 C190 230 170 200 150 168" />
                <path d="M202 266 C214 226 236 196 258 166" />
                <path d="M201 262 C201 220 200 180 200 136" strokeWidth="5" />
              </g>
              <g className="garden-canopy">
                {leaves.map((l, i) => (
                  <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry}
                    fill={['#1f6b4f', '#2a7d5c', '#185c43'][l.tone]} opacity={l.o} />
                ))}
                {blooms.slice(-SLOTS.length).map((b, i) => {
                  const p = SLOTS[i];
                  return (
                    <Flower key={b.id} {...p} s={p.s * flowerScale} delay={p.d}
                      colors={BLOOM_COLORS[b.type] || BLOOM_COLORS.guess}
                      closed={resting}
                      isNew={b.id === newestId}
                      label={labelFor ? labelFor(b) : b.dayKey}
                      onClick={onBloomTap ? () => onBloomTap(b) : undefined} />
                  );
                })}
              </g>
            </>
          )}
        </g>

        {/* fireflies — only when the garden is awake */}
        {!resting && !compact && fireflies.map((f, i) => (
          <circle key={i} className="firefly" cx={f.x} cy={f.y} r="5" fill="url(#gFly)"
            style={{ animationDelay: `${f.d}s`, animationDuration: `${f.dur}s` }} />
        ))}
        {resting && <rect className="garden-mist" x="-60" y="300" width="520" height="120" fill="#cfe3d9" opacity="0.08" rx="60" />}

        {/* the couple's names at the base */}
        {names.length === 2 && (
          <g transform="translate(200 452)">
            <text className="garden-names" textAnchor="middle" fill="#e9d5a6">{`${names[0]}  ♡  ${names[1]}`}</text>
          </g>
        )}
      </svg>
    </div>
  );
}
