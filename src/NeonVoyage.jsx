import useGame from "./hooks/useGame.js";
import StarField from "./components/StarField.jsx";
import FontLoader from "./components/FontLoader.jsx";
import GameBoard from "./components/GameBoard.jsx";
import ControlPanel from "./components/ControlPanel.jsx";
import PlayersPanel from "./components/PlayersPanel.jsx";
import MessageLog from "./components/MessageLog.jsx";
import ShopModal from "./components/ShopModal.jsx";
import TeleportModal from "./components/TeleportModal.jsx";
import SetupScreen from "./components/SetupScreen.jsx";
import FinishScreen from "./components/FinishScreen.jsx";
import { MAX_ROUNDS } from "./constants.js";

export default function NeonVoyage() {
  const game = useGame();

  if (game.gameState === "setup") {
    return (
      <SetupScreen
        numPlayers={game.numPlayers}
        setNumPlayers={game.setNumPlayers}
        playerNames={game.playerNames}
        setPlayerNames={game.setPlayerNames}
        startGame={game.startGame}
      />
    );
  }

  if (game.gameState === "finished") {
    return <FinishScreen players={game.players} onRestart={() => game.setGameState("setup")} />;
  }

  const currentP = game.players[game.currentPlayer];

  return (
    <div className="min-h-screen text-white relative overflow-hidden" style={{
      background: "radial-gradient(ellipse at top, #1a0b3d 0%, #0F1640 40%, #05081F 100%)",
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    }}>
      <StarField />

      <div className="relative z-10 max-w-7xl mx-auto p-4 lg:p-6">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-cyan-500/20">
          <div>
            <h1 className="text-3xl lg:text-4xl font-black tracking-tighter" style={{
              fontFamily: "'Orbitron', sans-serif",
              background: "linear-gradient(90deg, #00F0FF 0%, #FF2E9A 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              NEON VOYAGE
            </h1>
            <div className="text-xs tracking-widest text-cyan-300/70 mt-1">
              RUNDE {game.round} / {MAX_ROUNDS}
              {game.isFinalSprint && (
                <span className="text-pink-400 font-bold ml-2 animate-pulse">◆ SLUTTSPURT ◆</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-2 rounded-lg" style={{
            background: `linear-gradient(135deg, ${currentP.color.hex}22 0%, transparent 100%)`,
            border: `1px solid ${currentP.color.hex}`,
            boxShadow: currentP.color.glow,
          }}>
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ background: currentP.color.hex, boxShadow: currentP.color.glow }} />
            <div>
              <div className="text-xs text-white/60">TUR</div>
              <div className="font-bold" style={{ color: currentP.color.hex }}>{currentP.name}</div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div className="space-y-4">
            <GameBoard board={game.board} players={game.players} currentPlayer={game.currentPlayer} />

            <ControlPanel
              player={currentP}
              diceRolls={game.diceRolls}
              isRolling={game.isRolling}
              animatingMove={game.animatingMove}
              wager={game.wager}
              setWager={game.setWager}
              wagerMode={game.wagerMode}
              setWagerMode={game.setWagerMode}
              onRoll={game.handleRoll}
              onReroll={game.useReroll}
              onShowTeleport={() => game.setShowTeleport(true)}
            />

            <div className="backdrop-blur-sm rounded-xl p-4 border border-pink-500/30" style={{
              background: "rgba(255,46,154,0.08)",
            }}>
              <div className="text-xs tracking-widest text-pink-300/70 mb-1">SIGNAL</div>
              <div className="text-sm lg:text-base">{game.message}</div>
            </div>
          </div>

          <div className="space-y-4">
            <PlayersPanel
              players={game.players}
              currentPlayer={game.currentPlayer}
              leader={game.leader}
            />
            <MessageLog messages={game.messages} />
          </div>
        </div>
      </div>

      {game.showShop && (
        <ShopModal player={currentP} onBuy={game.buyBonus} onClose={game.closeShop} />
      )}
      {game.showTeleport && (
        <TeleportModal
          board={game.board}
          currentPos={currentP.pos}
          onSelect={game.useTeleportToken}
          onClose={() => game.setShowTeleport(false)}
        />
      )}

      <FontLoader />
    </div>
  );
}
