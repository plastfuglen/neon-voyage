import { useState, useEffect } from "react";
import {
  BOARD_SIZE, MAX_ROUNDS, FINAL_SPRINT_ROUNDS, STARTING_MONEY,
  PLAYER_COLORS, INITIAL_BOARD, BONUSES, CHANCE_CARDS, MYSTERY_OUTCOMES,
  WAGER_MODES, rollDice,
} from "../constants.js";

export default function useGame() {
  const [gameState, setGameState] = useState("setup");
  const [numPlayers, setNumPlayers] = useState(3);
  const [playerNames, setPlayerNames] = useState(["Spiller 1", "Spiller 2", "Spiller 3"]);
  const [players, setPlayers] = useState([]);
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [round, setRound] = useState(1);
  const [diceRolls, setDiceRolls] = useState([]);
  const [isRolling, setIsRolling] = useState(false);
  const [message, setMessage] = useState("Velkommen til Neon Voyage!");
  const [messages, setMessages] = useState([]);
  const [showShop, setShowShop] = useState(false);
  const [wager, setWager] = useState(0);
  const [wagerMode, setWagerMode] = useState(null);
  const [showTeleport, setShowTeleport] = useState(false);
  const [animatingMove, setAnimatingMove] = useState(false);

  const isFinalSprint = round > MAX_ROUNDS - FINAL_SPRINT_ROUNDS;

  useEffect(() => {
    setPlayerNames((prev) => {
      const n = [...prev];
      while (n.length < numPlayers) n.push(`Spiller ${n.length + 1}`);
      return n.slice(0, numPlayers);
    });
  }, [numPlayers]);

  // Dynamic board mutation every 3 rounds
  useEffect(() => {
    if (round > 1 && round % 3 === 1 && gameState === "playing") {
      setBoard((prev) => {
        const newBoard = [...prev];
        const changeable = Object.keys(INITIAL_BOARD.reduce((acc, t) => {
          acc[t] = true; return acc;
        }, {})).filter((t) => t !== "START" && t !== "PRISON");
        const allTypes = ["INCOME", "CHANCE", "SHOP", "MYSTERY", "BOOST", "TELEPORT", "DUEL", "THIEF"];
        for (let i = 0; i < 3; i++) {
          const idx = Math.floor(Math.random() * (BOARD_SIZE - 1)) + 1;
          if (newBoard[idx] !== "START" && newBoard[idx] !== "PRISON") {
            newBoard[idx] = allTypes[Math.floor(Math.random() * allTypes.length)];
          }
        }
        return newBoard;
      });
      logMessage("⚡ Brettet har skiftet form! Noen felter har endret type.");
    }
  }, [round, gameState]);

  const logMessage = (text) => {
    setMessage(text);
    setMessages((prev) => [{ text, time: Date.now() }, ...prev].slice(0, 20));
  };

  const updatePlayer = (idx, updater) => {
    setPlayers((prev) => {
      const next = [...prev];
      next[idx] = typeof updater === "function" ? updater(next[idx]) : updater;
      return next;
    });
  };

  const isLastPlace = (player, currentPlayers) => {
    const list = currentPlayers || players;
    const sorted = [...list].sort((a, b) => {
      return (b.laps * BOARD_SIZE + b.pos) - (a.laps * BOARD_SIZE + a.pos);
    });
    return sorted[sorted.length - 1].id === player.id && list.length > 1;
  };

  const startGame = () => {
    const newPlayers = Array.from({ length: numPlayers }, (_, i) => ({
      id: i,
      name: playerNames[i] || `Spiller ${i + 1}`,
      color: PLAYER_COLORS[i],
      pos: 0,
      laps: 0,
      money: STARTING_MONEY,
      inventory: {},
      buffs: {},
      inPrison: 0,
      totalDistance: 0,
    }));
    setPlayers(newPlayers);
    setGameState("playing");
    setCurrentPlayer(0);
    setRound(1);
    setBoard(INITIAL_BOARD);
    logMessage(`Spillet har startet! ${newPlayers[0].name} begynner.`);
  };

  const nextTurn = () => {
    setDiceRolls([]);
    setPlayers((prev) => {
      const player = prev[currentPlayer];
      if (player?.buffs?.extraRoll) {
        // Give extra roll to same player
        const next = [...prev];
        next[currentPlayer] = { ...player, buffs: { ...player.buffs, extraRoll: false } };
        logMessage(`${player.name} får et ekstra kast!`);
        return next;
      }

      let next = currentPlayer + 1;
      let newRound = round;
      if (next >= prev.length) {
        next = 0;
        newRound = round + 1;
        if (newRound > MAX_ROUNDS) {
          setGameState("finished");
          return prev;
        }
        setRound(newRound);
        if (newRound === MAX_ROUNDS - FINAL_SPRINT_ROUNDS + 1) {
          logMessage(`🔥 SLUTTSPURT! De siste ${FINAL_SPRINT_ROUNDS} rundene gir dobbel belønning!`);
        }
      }
      setCurrentPlayer(next);
      return prev;
    });
  };

  const handleFieldEffect = (pos) => {
    const sprintMult = isFinalSprint ? 2 : 1;

    setPlayers((prev) => {
      const player = prev[currentPlayer];
      const fieldType = board[pos];

      switch (fieldType) {
        case "INCOME": {
          const base = (Math.floor(Math.random() * 6) + 1) * 50;
          const doubled = player.buffs.doubleIncome ? base * 2 : base;
          const amount = doubled * sprintMult;
          const next = [...prev];
          next[currentPlayer] = { ...player, money: player.money + amount, buffs: { ...player.buffs, doubleIncome: false } };
          logMessage(`💰 Inntektsfelt! ${player.name} fikk ${amount}.`);
          setTimeout(nextTurn, 1200);
          return next;
        }
        case "CHANCE": {
          const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
          let result = card.effect(player);
          if (result.money !== undefined && isFinalSprint) {
            const diff = result.money - player.money;
            result.money = player.money + diff * sprintMult;
          }
          const next = [...prev];
          next[currentPlayer] = { ...player, ...result };
          logMessage(`🎴 Sjansekort: ${card.text}`);
          setTimeout(() => {
            if (result.pos !== undefined && result.pos !== player.pos) {
              setTimeout(() => handleFieldEffect(result.pos), 400);
            } else {
              nextTurn();
            }
          }, 1400);
          return next;
        }
        case "PRISON": {
          const next = [...prev];
          if (player.buffs.shield) {
            next[currentPlayer] = { ...player, buffs: { ...player.buffs, shield: false } };
            logMessage(`🛡️ ${player.name}s skjold beskyttet mot fengsel!`);
          } else {
            next[currentPlayer] = { ...player, inPrison: 2 };
            logMessage(`🔒 ${player.name} havnet i fengsel for 2 runder!`);
          }
          setTimeout(nextTurn, 1400);
          return next;
        }
        case "TELEPORT": {
          const jump = Math.floor(Math.random() * 11) - 5;
          const newPos = (player.pos + jump + BOARD_SIZE) % BOARD_SIZE;
          const next = [...prev];
          next[currentPlayer] = { ...player, pos: newPos };
          logMessage(`↯ Teleport! ${player.name} hopper ${jump > 0 ? "+" : ""}${jump} felt.`);
          setTimeout(() => handleFieldEffect(newPos), 800);
          return next;
        }
        case "SHOP": {
          logMessage(`★ ${player.name} ankom butikken!`);
          setShowShop(true);
          return prev;
        }
        case "DUEL": {
          const others = prev.filter((p) => p.id !== player.id);
          const opponent = others.reduce((closest, p) => {
            return Math.abs(p.pos - player.pos) < Math.abs(closest.pos - player.pos) ? p : closest;
          }, others[0]);
          const myRoll = Math.floor(Math.random() * 6) + 1;
          const theirRoll = Math.floor(Math.random() * 6) + 1;
          const stake = 200 * sprintMult;
          const next = [...prev];
          if (myRoll > theirRoll) {
            next[currentPlayer] = { ...player, money: player.money + stake };
            next[opponent.id] = { ...opponent, money: Math.max(0, opponent.money - stake) };
            logMessage(`⚔ Duell mot ${opponent.name}: ${myRoll} vs ${theirRoll}. ${player.name} vant ${stake}!`);
          } else if (theirRoll > myRoll) {
            next[currentPlayer] = { ...player, money: Math.max(0, player.money - stake) };
            next[opponent.id] = { ...opponent, money: opponent.money + stake };
            logMessage(`⚔ Duell mot ${opponent.name}: ${myRoll} vs ${theirRoll}. ${player.name} tapte ${stake}.`);
          } else {
            logMessage(`⚔ Duell uavgjort (${myRoll} vs ${theirRoll}).`);
          }
          setTimeout(nextTurn, 1600);
          return next;
        }
        case "MYSTERY": {
          const outcome = MYSTERY_OUTCOMES[Math.floor(Math.random() * MYSTERY_OUTCOMES.length)];
          const result = outcome.effect(player);
          const next = [...prev];
          next[currentPlayer] = { ...player, ...result };
          logMessage(`◈ Mysterium: ${outcome.text}`);
          setTimeout(nextTurn, 1600);
          return next;
        }
        case "BOOST": {
          const next = [...prev];
          next[currentPlayer] = { ...player, buffs: { ...player.buffs, extraRoll: true } };
          logMessage(`▲ Boost! ${player.name} får gratis ekstra kast.`);
          setTimeout(nextTurn, 1200);
          return next;
        }
        case "THIEF": {
          const leader = [...prev].sort((a, b) =>
            (b.laps * BOARD_SIZE + b.pos) - (a.laps * BOARD_SIZE + a.pos)
          )[0];
          const next = [...prev];
          if (leader.id !== player.id) {
            const stolen = Math.min(200 * sprintMult, leader.money);
            next[currentPlayer] = { ...player, money: player.money + stolen };
            next[leader.id] = { ...leader, money: leader.money - stolen };
            logMessage(`✦ ${player.name} stjal ${stolen} fra leder ${leader.name}!`);
          } else {
            logMessage(`✦ ${player.name} er allerede leder — ingen å stjele fra.`);
          }
          setTimeout(nextTurn, 1400);
          return next;
        }
        default: {
          setTimeout(nextTurn, 800);
          return prev;
        }
      }
    });
  };

  const movePlayer = (steps) => {
    setAnimatingMove(true);
    setPlayers((prevPlayers) => {
      let currentPos = prevPlayers[currentPlayer].pos;
      let lapsGained = 0;
      let stepsLeft = steps;
      let playersCopy = [...prevPlayers];

      const stepInterval = setInterval(() => {
        if (stepsLeft <= 0) {
          clearInterval(stepInterval);
          setAnimatingMove(false);
          setPlayers((prev) => {
            const next = [...prev];
            const p = next[currentPlayer];
            next[currentPlayer] = {
              ...p,
              pos: currentPos,
              laps: p.laps + lapsGained,
              totalDistance: p.totalDistance + steps,
              money: p.money + lapsGained * 200,
              buffs: {
                ...p.buffs,
                extraDiceRounds: p.buffs.extraDiceRounds > 0 ? p.buffs.extraDiceRounds - 1 : 0,
              },
            };
            return next;
          });
          if (lapsGained > 0) {
            logMessage(`${prevPlayers[currentPlayer].name} passerte START og fikk ${lapsGained * 200}!`);
          }
          setTimeout(() => handleFieldEffect(currentPos), 400);
          return;
        }
        currentPos = (currentPos + 1) % BOARD_SIZE;
        if (currentPos === 0) lapsGained++;
        stepsLeft--;
        setPlayers((prev) => {
          const next = [...prev];
          next[currentPlayer] = { ...next[currentPlayer], pos: currentPos };
          return next;
        });
      }, 180);

      return prevPlayers;
    });
  };

  const handleRoll = () => {
    if (isRolling || animatingMove) return;
    const player = players[currentPlayer];

    if (player.inPrison > 0) {
      if (player.inventory.JAIL_KEY > 0) {
        updatePlayer(currentPlayer, (p) => ({
          ...p,
          inPrison: 0,
          inventory: { ...p.inventory, JAIL_KEY: p.inventory.JAIL_KEY - 1 },
        }));
        logMessage(`${player.name} bruker fengselsnøkkel og slipper fri!`);
        return;
      }
      updatePlayer(currentPlayer, (p) => ({ ...p, inPrison: p.inPrison - 1 }));
      logMessage(`${player.name} sitter i fengsel (${player.inPrison - 1} runder igjen).`);
      setTimeout(nextTurn, 800);
      return;
    }

    setIsRolling(true);
    let diceCount = player.buffs.extraDiceRounds > 0 ? 2 : 1;
    const handicapBonus = isLastPlace(player) && round % 3 === 0 ? 1 : 0;

    let animTicks = 0;
    const animInterval = setInterval(() => {
      setDiceRolls(Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1));
      animTicks++;
      if (animTicks > 10) {
        clearInterval(animInterval);
        const result = rollDice(diceCount);
        let totalMove = result.total + handicapBonus;

        if (player.buffs.multiplier) {
          totalMove *= 2;
          updatePlayer(currentPlayer, (p) => ({ ...p, buffs: { ...p.buffs, multiplier: false } }));
        }

        setDiceRolls(result.rolls);
        setIsRolling(false);

        let logText = `${player.name} kastet ${result.rolls.join(" + ")} = ${result.total}`;
        if (handicapBonus) logText += ` (+${handicapBonus} handicap)`;
        if (player.buffs.multiplier) logText += ` ×2 multiplikator!`;

        if (wager > 0 && wagerMode) {
          const mode = WAGER_MODES[wagerMode];
          const highestDie = Math.max(...result.rolls);
          if (highestDie >= mode.minRoll) {
            const profit = Math.floor(wager * mode.multiplier) - wager;
            updatePlayer(currentPlayer, (p) => ({ ...p, money: p.money + profit }));
            logText += ` — ${mode.label.toUpperCase()}-satsing vunnet! +${profit}`;
          } else {
            updatePlayer(currentPlayer, (p) => ({ ...p, money: p.money - wager }));
            logText += ` — ${mode.label.toUpperCase()}-satsing tapt! -${wager}`;
          }
          setWager(0);
          setWagerMode(null);
        }

        logMessage(logText);
        movePlayer(totalMove);
      }
    }, 80);
  };

  const buyBonus = (key) => {
    const player = players[currentPlayer];
    const bonus = BONUSES[key];
    if (player.money < bonus.cost) return;
    updatePlayer(currentPlayer, (p) => {
      const newInv = { ...p.inventory, [key]: (p.inventory[key] || 0) + 1 };
      let newBuffs = { ...p.buffs };
      if (key === "EXTRA_DICE") newBuffs.extraDiceRounds = 3;
      if (key === "MULTIPLIER") newBuffs.multiplier = true;
      if (key === "SHIELD") newBuffs.shield = true;
      if (key === "DOUBLE_INCOME") newBuffs.doubleIncome = true;
      return { ...p, money: p.money - bonus.cost, inventory: newInv, buffs: newBuffs };
    });
    logMessage(`${player.name} kjøpte ${bonus.name}!`);
  };

  const closeShop = () => {
    setShowShop(false);
    setTimeout(nextTurn, 400);
  };

  const useTeleportToken = (targetPos) => {
    const player = players[currentPlayer];
    if (!player.inventory.TELEPORT_TOKEN) return;
    updatePlayer(currentPlayer, (p) => ({
      ...p,
      pos: targetPos,
      inventory: { ...p.inventory, TELEPORT_TOKEN: p.inventory.TELEPORT_TOKEN - 1 },
    }));
    setShowTeleport(false);
    logMessage(`↯ ${player.name} brukte teleport-brikke!`);
    setTimeout(() => handleFieldEffect(targetPos), 400);
  };

  const useReroll = () => {
    const player = players[currentPlayer];
    if (!player.inventory.REROLL || isRolling) return;
    updatePlayer(currentPlayer, (p) => ({
      ...p,
      inventory: { ...p.inventory, REROLL: p.inventory.REROLL - 1 },
    }));
    logMessage(`${player.name} bruker omkast!`);
    setDiceRolls([]);
  };

  const leader = players.length > 0
    ? [...players].sort((a, b) => (b.laps * BOARD_SIZE + b.pos) - (a.laps * BOARD_SIZE + a.pos))[0]
    : null;

  return {
    gameState, setGameState,
    numPlayers, setNumPlayers,
    playerNames, setPlayerNames,
    players, board,
    currentPlayer, round,
    diceRolls, isRolling,
    message, messages,
    showShop, showTeleport, setShowTeleport,
    wager, setWager,
    wagerMode, setWagerMode,
    animatingMove,
    isFinalSprint, leader,
    startGame, handleRoll,
    buyBonus, closeShop,
    useTeleportToken, useReroll,
  };
}
