import type { ArticleVisualKind } from "@/lib/portfolio-data";

export function BcflVisual() {
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <defs>
        <linearGradient id="bcflBg" x1="0" x2="1">
          <stop offset="0" stopColor="#3E5974" stopOpacity="0.15" />
          <stop offset="1" stopColor="#A07D54" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill="url(#bcflBg)" rx="12" />
      {/* central server */}
      <rect x="130" y="20" width="60" height="34" rx="8" fill="#3E5974" />
      <text x="160" y="41" textAnchor="middle" fill="#EEEAE2" fontSize="10" fontFamily="ui-monospace">
        server
      </text>
      <text x="160" y="70" textAnchor="middle" fill="#3E5974" fontSize="10" fontFamily="ui-serif" fontStyle="italic">
        w_t
      </text>
      {/* clients */}
      {[40, 110, 180, 250].map((x, i) => (
        <g key={x}>
          <line x1="160" y1="54" x2={x + 20} y2="110" stroke="#A07D54" strokeWidth="1" strokeDasharray="3 3" />
          <rect x={x} y="108" width="40" height="30" rx="6" fill="#A07D54" opacity="0.85" />
          <text x={x + 20} y="127" textAnchor="middle" fill="#EEEAE2" fontSize="9" fontFamily="ui-monospace">
            c{i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DpoVisual() {
  return (
    <div className="flex h-full items-center justify-center bg-[color-mix(in_oklab,var(--slate-ink)_8%,transparent)] p-6">
      <div className="text-center font-display text-lg leading-tight" style={{ color: "var(--slate-ink)" }}>
        π<sub>ref</sub>(y | x) · exp
        <span className="mx-0.5">(</span>
        <span className="italic">f</span>
        (r<sub>φ</sub>, π<sub>ref</sub>, β)
        <span className="mx-0.5">)</span>
        <div className="mt-2 h-px w-32 mx-auto" style={{ backgroundColor: "var(--tan)" }} />
        <div className="mt-2 text-xs text-muted-foreground font-sans not-italic">
          DPO objective — reward folded into policy
        </div>
      </div>
    </div>
  );
}

export function SbertVisual() {
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <rect width="320" height="160" fill="#5D5646" opacity="0.08" rx="12" />
      {[
        { x: 30, label: "A" },
        { x: 190, label: "B" },
      ].map(({ x, label }) => (
        <g key={label}>
          <rect x={x} y="20" width="100" height="26" rx="6" fill="#EEEAE2" stroke="#3E5974" />
          <text x={x + 50} y="37" textAnchor="middle" fontSize="10" fill="#3E5974" fontFamily="ui-monospace">
            Sentence {label}
          </text>
          <rect x={x} y="58" width="100" height="30" rx="6" fill="#3E5974" />
          <text x={x + 50} y="77" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">
            BERT
          </text>
          <line x1={x + 50} y1="88" x2={x + 50} y2="108" stroke="#A07D54" strokeWidth="1.5" />
        </g>
      ))}
      <rect x="80" y="110" width="160" height="30" rx="6" fill="#A07D54" />
      <text x="160" y="129" textAnchor="middle" fontSize="11" fill="#EEEAE2" fontFamily="ui-serif" fontStyle="italic">
        (u, v, |u − v|)
      </text>
    </svg>
  );
}

export function PythonVisual() {
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <rect width="320" height="160" fill="#3E5974" opacity="0.08" rx="12" />
      <rect x="28" y="24" width="264" height="112" rx="10" fill="#3E5974" />
      <circle cx="44" cy="38" r="3.5" fill="#A07D54" />
      <circle cx="56" cy="38" r="3.5" fill="#EEEAE2" opacity="0.6" />
      <circle cx="68" cy="38" r="3.5" fill="#EEEAE2" opacity="0.35" />
      <text x="44" y="68" fontSize="12" fontFamily="ui-monospace" fill="#A07D54">
        lazy
        <tspan fill="#EEEAE2"> import pandas as pd</tspan>
      </text>
      <text x="44" y="90" fontSize="12" fontFamily="ui-monospace" fill="#EEEAE2">
        cfg = frozendict(mode=&quot;safe&quot;)
      </text>
      <text x="44" y="112" fontSize="12" fontFamily="ui-monospace" fill="#EEEAE2" opacity="0.75">
        # Python 3.15
      </text>
    </svg>
  );
}

export function Blip2Visual() {
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <rect width="320" height="160" fill="#A07D54" opacity="0.1" rx="12" />
      <rect x="20" y="55" width="80" height="50" rx="8" fill="#3E5974" />
      <text x="60" y="76" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">image</text>
      <text x="60" y="90" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">encoder ❄</text>
      <rect x="125" y="62" width="70" height="36" rx="18" fill="#A07D54" />
      <text x="160" y="84" textAnchor="middle" fontSize="11" fill="#EEEAE2" fontFamily="ui-serif" fontStyle="italic">Q-Former</text>
      <rect x="220" y="55" width="80" height="50" rx="8" fill="#3E5974" />
      <text x="260" y="76" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">LLM</text>
      <text x="260" y="90" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">frozen ❄</text>
      <line x1="100" y1="80" x2="125" y2="80" stroke="#A07D54" strokeWidth="1.5" />
      <line x1="195" y1="80" x2="220" y2="80" stroke="#A07D54" strokeWidth="1.5" />
      <text x="160" y="125" textAnchor="middle" fontSize="10" fill="#3E5974" fontFamily="ui-monospace">32 queries</text>
    </svg>
  );
}

export function FlareVisual() {
  const tokens = [
    { t: "The", p: 0.95 },
    { t: "model", p: 0.9 },
    { t: "scored", p: 0.82 },
    { t: "???", p: 0.28 },
  ];
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <rect width="320" height="160" fill="#3E5974" opacity="0.08" rx="12" />
      <text x="20" y="30" fontSize="10" fill="#3E5974" fontFamily="ui-monospace">draft → doubt → retrieve</text>
      {tokens.map((tok, i) => {
        const x = 20 + i * 72;
        const h = tok.p * 70;
        const low = tok.p < 0.5;
        return (
          <g key={tok.t}>
            <rect x={x} y={120 - h} width="56" height={h} rx="6" fill={low ? "#A07D54" : "#3E5974"} opacity={low ? 1 : 0.85} />
            <text x={x + 28} y="138" textAnchor="middle" fontSize="10" fill="#3E5974" fontFamily="ui-monospace">{tok.t}</text>
          </g>
        );
      })}
      <line x1="16" y1="85" x2="304" y2="85" stroke="#A07D54" strokeWidth="1" strokeDasharray="4 3" />
      <text x="304" y="80" textAnchor="end" fontSize="9" fill="#A07D54" fontFamily="ui-serif" fontStyle="italic">θ</text>
    </svg>
  );
}

export function TrustVisual() {
  return (
    <svg viewBox="0 0 320 160" className="w-full">
      <rect width="320" height="160" fill="#5D5646" opacity="0.08" rx="12" />
      <rect x="20" y="66" width="90" height="28" rx="6" fill="#3E5974" />
      <text x="65" y="84" textAnchor="middle" fontSize="10" fill="#EEEAE2" fontFamily="ui-monospace">frozen prefix</text>
      {[30, 60, 90, 120].map((y, i) => (
        <g key={y}>
          <path d={`M110 80 C 150 80, 160 ${y}, 200 ${y}`} stroke="#A07D54" strokeWidth="1.5" fill="none" />
          <rect x="200" y={y - 9} width="70" height="18" rx="5" fill="#A07D54" opacity={0.55 + i * 0.1} />
          <text x="235" y={y + 4} textAnchor="middle" fontSize="9" fill="#EEEAE2" fontFamily="ui-monospace">rollout {i + 1}</text>
        </g>
      ))}
      <text x="292" y="84" textAnchor="middle" fontSize="12" fill="#3E5974" fontFamily="ui-serif" fontStyle="italic">≈</text>
    </svg>
  );
}

export function ArticleVisual({ kind }: { kind: ArticleVisualKind }) {
  switch (kind) {
    case "python":
      return <PythonVisual />;
    case "blip2":
      return <Blip2Visual />;
    case "flare":
      return <FlareVisual />;
    case "trust":
      return <TrustVisual />;
    case "bcfl":
      return <BcflVisual />;
    case "dpo":
      return <DpoVisual />;
    default:
      return <SbertVisual />;
  }
}
