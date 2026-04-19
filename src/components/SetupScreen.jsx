import { PLAYER_COLORS, MAX_ROUNDS, FINAL_SPRINT_ROUNDS } from "../constants.js";
import StarField from "./StarField.jsx";
import FontLoader from "./FontLoader.jsx";

export default function SetupScreen({ numPlayers, setNumPlayers, playerNames, setPlayerNames, startGame }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden" style={{
      background: "radial-gradient(ellipse at top, #1a0b3d 0%, #0F1640 40%, #05081F 100%)",
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    }}>
      <StarField />

      <div className="relative z-10 max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="text-xs tracking-[0.4em] text-cyan-400/70 mb-2">EN KOSMISK REISE</div>
          <h1 className="text-5xl lg:text-6xl font-black tracking-tighter mb-3" style={{
            fontFamily: "'Orbitron', sans-serif",
            background: "linear-gradient(90deg, #00F0FF 0%, #FF2E9A 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: "0 0 40px rgba(0,240,255,0.3)",
          }}>
            NEON<br />VOYAGE
          </h1>
          <div className="text-sm text-white/60 max-w-xs mx-auto">
            Kast terninger, samle rikdom, overlev fengslet og vinn kappløpet gjennom galaksen.
          </div>
        </div>

        <div className="backdrop-blur-sm rounded-2xl p-6 border border-cyan-500/30" style={{
          background: "rgba(15, 22, 64, 0.6)",
        }}>
          <div className="mb-5">
            <label className="text-xs tracking-widest text-cyan-300/70 block mb-3" style={{ fontFamily: "'Orbitron', sans-serif" }}>
              ANTALL SPILLERE
            </label>
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setNumPlayers(n)}
                  className="flex-1 py-3 rounded-lg font-bold transition-all"
                  style={{
                    background: numPlayers === n ? "linear-gradient(135deg, #00F0FF 0%, #00A8D6 100%)" : "rgba(255,255,255,0.05)",
                    color: numPlayers === n ? "#05081F" : "#ffffff",
                    border: `1px solid ${numPlayers === n ? "#00F0FF" : "#ffffff20"}`,
                    boxShadow: numPlayers === n ? "0 0 20px rgba(0,240,255,0.3)" : "none",
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <label className="text-xs tracking-widest text-cyan-300/70 block" style={{ fontFamily: "'Orbitron', sans-serif" }}>
              SPILLERE
            </label>
            {Array.from({ length: numPlayers }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: PLAYER_COLORS[i].hex,
                    boxShadow: PLAYER_COLORS[i].glow,
                    color: "#05081F",
                  }}>
                  {i + 1}
                </div>
                <input
                  value={playerNames[i] || ""}
                  onChange={(e) => {
                    const n = [...playerNames];
                    n[i] = e.target.value;
                    setPlayerNames(n);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 focus:border-cyan-400/60 focus:outline-none transition-colors"
                  placeholder={`Spiller ${i + 1}`}
                />
              </div>
            ))}
          </div>

          <button
            onClick={startGame}
            className="w-full py-4 rounded-lg font-black tracking-widest transition-all hover:scale-[1.02] active:scale-95"
            style={{
              background: "linear-gradient(135deg, #00F0FF 0%, #FF2E9A 100%)",
              color: "#05081F",
              boxShadow: "0 0 40px rgba(0,240,255,0.4)",
              fontFamily: "'Orbitron', sans-serif",
            }}
          >
            START REISEN ▸
          </button>
        </div>

        <div className="text-center mt-6 text-[10px] tracking-widest text-white/30">
          {MAX_ROUNDS} RUNDER • {FINAL_SPRINT_ROUNDS} RUNDERS SLUTTSPURT
        </div>
      </div>

      <FontLoader />
    </div>
  );
}
