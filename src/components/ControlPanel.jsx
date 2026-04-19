import { BONUSES } from "../constants.js";
import Dice from "./Dice.jsx";
import Tag from "./Tag.jsx";
import WagerPanel from "./WagerPanel.jsx";

export default function ControlPanel({
  player, diceRolls, isRolling, animatingMove,
  wager, setWager, wagerMode, setWagerMode,
  onRoll, onReroll, onShowTeleport,
}) {
  const canRoll = !isRolling && !animatingMove && !(wager > 0 && !wagerMode);

  return (
    <div className="backdrop-blur-sm rounded-2xl p-5 border border-cyan-500/20" style={{
      background: "rgba(15, 22, 64, 0.6)",
    }}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex gap-3">
          {diceRolls.length > 0
            ? diceRolls.map((d, i) => <Dice key={i} value={d} rolling={isRolling} />)
            : (
              <>
                <Dice value={0} rolling={false} dim />
                {player.buffs?.extraDiceRounds > 0 && <Dice value={0} rolling={false} dim />}
              </>
            )}
        </div>

        <button
          onClick={onRoll}
          disabled={!canRoll}
          className="px-6 py-3 rounded-lg font-bold tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #00F0FF 0%, #00A8D6 100%)",
            color: "#05081F",
            boxShadow: "0 0 30px rgba(0,240,255,0.4)",
            fontFamily: "'Orbitron', sans-serif",
          }}
        >
          {player.inPrison > 0 ? "FENGSEL" : isRolling ? "KASTER..." : "KAST"}
        </button>
      </div>

      {!isRolling && !animatingMove && player.inPrison === 0 && (
        <WagerPanel
          wager={wager}
          setWager={setWager}
          wagerMode={wagerMode}
          setWagerMode={setWagerMode}
          playerMoney={player.money}
        />
      )}

      {Object.keys(player.inventory).length > 0 && (
        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
          {Object.entries(player.inventory).map(([key, count]) => {
            if (count <= 0) return null;
            const bonus = BONUSES[key];
            const canUse = key === "REROLL" || key === "TELEPORT_TOKEN";
            return (
              <button
                key={key}
                onClick={() => {
                  if (key === "REROLL") onReroll();
                  if (key === "TELEPORT_TOKEN") onShowTeleport();
                }}
                disabled={!canUse}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-all"
                style={{
                  background: `${bonus.color}15`,
                  borderColor: `${bonus.color}60`,
                  cursor: canUse ? "pointer" : "default",
                }}
              >
                <span style={{ color: bonus.color }}>{bonus.icon}</span>
                <span>{bonus.name}</span>
                <span className="font-bold" style={{ color: bonus.color }}>×{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {(player.buffs?.shield || player.buffs?.multiplier || player.buffs?.doubleIncome || player.buffs?.extraDiceRounds > 0) && (
        <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-white/10">
          {player.buffs.shield && <Tag color="#3EFF8B">🛡️ Skjold aktivt</Tag>}
          {player.buffs.multiplier && <Tag color="#FF2E9A">×2 Neste kast</Tag>}
          {player.buffs.doubleIncome && <Tag color="#00FFB8">$$ Dobbel inntekt</Tag>}
          {player.buffs.extraDiceRounds > 0 && <Tag color="#00F0FF">⚃ Ekstra terning ({player.buffs.extraDiceRounds})</Tag>}
        </div>
      )}
    </div>
  );
}
