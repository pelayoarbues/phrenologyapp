export function ScrollStageSpecCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3.5 max-w-[340px]">
      {/* Card 1: Sovereign Air-Gap */}
      <div className="p-3.5 bg-[#0A0A0A]/90 border border-white/12 rounded-lg backdrop-blur-sm lg:-rotate-[1.5deg]">
        <div className="text-[11px] font-mono-tabular tracking-wider text-neutral-300 font-semibold">
          PRIVACY-FIRST
        </div>
        <svg
          viewBox="0 0 120 26"
          className="w-full h-6 my-1.5 text-white/80"
          fill="none"
          aria-hidden="true"
        >
          <line x1="2" y1="13" x2="118" y2="13" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
          <path
            d="M6 19 C 26 7, 46 7, 64 13 C 82 19, 98 9, 114 8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <div className="text-xs text-neutral-400 leading-snug">
          <span className="font-mono-tabular text-white font-medium">0 bytes</span> uploaded to cloud
        </div>
      </div>

      {/* Card 2: 468-Node Mesh */}
      <div className="p-3.5 bg-[#0A0A0A]/90 border border-white/12 rounded-lg backdrop-blur-sm lg:translate-y-3 lg:rotate-[1.2deg]">
        <div className="text-[11px] font-mono-tabular tracking-wider text-neutral-300 font-semibold">
          SPATIAL MESH
        </div>
        <svg
          viewBox="0 0 120 26"
          className="w-full h-6 my-1.5 text-white/80"
          fill="none"
          aria-hidden="true"
        >
          <line x1="2" y1="20" x2="118" y2="20" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
          <path
            d="M10 20 Q 60 2 110 20"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <line x1="60" y1="5" x2="60" y2="20" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1" />
        </svg>
        <div className="text-xs text-neutral-400 leading-snug">
          <span className="font-mono-tabular text-white font-medium">468 vectors</span> in &lt; 40 ms
        </div>
      </div>

      {/* Card 3: 37 Trait Dimensions */}
      <div className="p-3.5 bg-[#0A0A0A]/90 border border-white/12 rounded-lg backdrop-blur-sm sm:col-span-2 lg:col-span-2 lg:max-w-[220px] lg:ml-6 lg:-rotate-[0.8deg]">
        <div className="text-[11px] font-mono-tabular tracking-wider text-neutral-300 font-semibold">
          TRAIT MAPPING
        </div>
        <svg
          viewBox="0 0 140 24"
          className="w-full h-5 my-1.5 text-white/80"
          fill="none"
          aria-hidden="true"
        >
          <line x1="4" y1="12" x2="136" y2="12" stroke="currentColor" strokeOpacity="0.26" strokeWidth="1" />
          {[16, 38, 60, 82, 104, 124].map((x) => (
            <line key={x} x1={x} y1="7" x2={x} y2="17" stroke="currentColor" strokeWidth="1.2" />
          ))}
        </svg>
        <div className="text-xs text-neutral-400 leading-snug">
          <span className="font-mono-tabular text-white font-medium">37 traits</span> · ±0.01σ precision
        </div>
      </div>
    </div>
  );
}
