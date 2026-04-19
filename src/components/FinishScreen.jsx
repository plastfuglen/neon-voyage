import { BOARD_SIZE } from "../constants.js";
import StarField from "./StarField.jsx";
import FontLoader from "./FontLoader.jsx";

export default function FinishScreen({ players, onRestart }) {
  const sorted = [...players].sort((a, b) => {
    const aD = a.laps * BOARD_SIZE + a.pos;
    const bD = b.laps * BOARD_SIZE + b.pos;
    if (bD !== aD) return bD - aD;
    return b.money - a.money;
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden" style={{
      background: "radial-gradient(ellipse at top, #1a0b3d 0%, #0F1640 40%, #05081F 100%)",
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    }}>
      <StarField />

      <div className="relative z-10 max-w-xl w-full">
        <div className="text-center mb-8">
          <div className="text-xs tracking-[0.4em] text-cyan-400/70 mb-2">REISEN ER FULLFØRT</div>
          <h1 className="text-5xl font-black tracking-tighter mb-2" style={{
            fontFamily: "'Orbitron', sans-serif",
            background: "linear-gradient(90deg, #FFD447 0%, #FF2E9A 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            SLUTTRESULTAT
          </h1>
        </div>

        <div className="space-y-3 mb-6">
          {sorted.map((p, rank) => (
            <div
              key={p.id}
              className="flex items-center gap-4 p-4 rounded-2xl border backdrop-blur-sm"
              style={{
                background: rank === 0 ? `linear-gradient(135deg, ${p.color.hex}20 0%, transparent 100%)` : "rgba(15,22,64,0.6)",
                borderColor: rank === 0 ? p.color.hex : "#ffffff15",
                boxShadow: rank === 0 ? p.color.glow : "none",
              }}
            >
              <div className="text-4xl font-black w-12 text-center" style={{
                fontFamily: "'Orbitron', sans-serif",
                color: rank === 0 ? "#FFD447" : "#ffffff40",
              }}>
                {rank + 1}
              </div>
              <div className="flex-1">
                <div className="font-bold text-lg" style={{ color: p.color.hex }}>
                  {p.name} {rank === 0 && "◆"}
                </div>
                <div className="text-xs text-white/60">
                  Avstand {p.laps * BOARD_SIZE + p.pos} • {p.laps} runder • {p.money} kreditt
                </div>
              </div>
              {rank === 0 && (
                <div className="text-xs tracking-widest font-bold" style={{ color: "#FFD447", fontFamily: "'Orbitron', sans-serif" }}>
                  VINNER
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={onRestart}
          className="w-full py-4 rounded-lg font-black tracking-widest transition-all hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, #00F0FF 0%, #FF2E9A 100%)",
            color: "#05081F",
            fontFamily: "'Orbitron', sans-serif",
          }}
        >
          NY REISE ▸
        </button>
      </div>

      <FontLoader />
    </div>
  );
}
