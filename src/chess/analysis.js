function parsePgnHeaders(pgn) {
  const headers = {};
  const re = /\[(\w+)\s+"([^"]*)"\]/g;
  let m;
  while ((m = re.exec(pgn)) !== null) headers[m[1]] = m[2];
  return headers;
}

function getOpeningName(headers) {
  if (headers.ECOUrl) {
    const slug = headers.ECOUrl.split('/').pop() || '';
    return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Ukjent';
  }
  return headers.Opening || headers.ECO || 'Ukjent åpning';
}

function countMovesInPgn(pgn) {
  const body = pgn.replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '');
  return (body.match(/\d+\./g) || []).length;
}

function hasTimePressure(pgn) {
  // Look for clock ≤ 30 seconds: [%clk 0:00:XX]
  return /\[%clk 0:00:[0-2]\d\]/.test(pgn);
}

function getTimeoutType(termination, result) {
  return (
    result === 'timeout' ||
    /on time/i.test(termination) ||
    /time/i.test(termination)
  );
}

const LOSS_RESULTS = new Set([
  'resigned', 'checkmated', 'timeout', 'abandoned', 'timevsinsufficient',
]);
const DRAW_RESULTS = new Set([
  'agreed', 'repetition', 'stalemate', 'insufficient', '50move',
  'timevsinsufficient', 'kingofthehill',
]);

export function processGames(allGames, username, timeControlFilter = 'all') {
  let games = allGames;
  if (timeControlFilter !== 'all') {
    games = allGames.filter(g => g.time_class === timeControlFilter);
  }
  if (!games.length) return [];

  return games.map(game => {
    const isWhite =
      (game.white?.username || '').toLowerCase() === username.toLowerCase();
    const player = isWhite ? game.white : game.black;
    const opponent = isWhite ? game.black : game.white;
    if (!player) return null;

    const accuracy = game.accuracies
      ? (isWhite ? game.accuracies.white : game.accuracies.black)
      : null;

    const headers = parsePgnHeaders(game.pgn || '');
    const endDate = new Date((game.end_time || 0) * 1000);

    const won = player.result === 'win';
    const drew = DRAW_RESULTS.has(player.result);
    const result = won ? 'win' : drew ? 'draw' : 'loss';
    const timeout = getTimeoutType(headers.Termination || '', player.result);

    return {
      endTime: game.end_time,
      date: endDate.toISOString().split('T')[0],
      hour: endDate.getHours(),
      dayOfWeek: endDate.getDay(),
      isWhite,
      rating: parseInt(player.rating) || 0,
      opponentRating: parseInt(opponent?.rating) || 0,
      accuracy,
      result,
      timeout,
      timePressure: hasTimePressure(game.pgn || ''),
      timeClass: game.time_class,
      opening: getOpeningName(headers),
      eco: headers.ECO || '?',
      moveCount: countMovesInPgn(game.pgn || ''),
      url: game.url,
    };
  }).filter(Boolean).filter(g => g.rating > 0);
}

function avg(arr) {
  if (!arr.length) return null;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function winRate(games) {
  if (!games.length) return 0;
  return games.filter(g => g.result === 'win').length / games.length;
}

function groupStats(games) {
  const withAcc = games.filter(g => g.accuracy !== null);
  return {
    total: games.length,
    wins: games.filter(g => g.result === 'win').length,
    losses: games.filter(g => g.result === 'loss').length,
    draws: games.filter(g => g.result === 'draw').length,
    winRate: winRate(games),
    avgAccuracy: avg(withAcc.map(g => g.accuracy)),
  };
}

export function analyzeGames(processed) {
  if (!processed.length) return null;

  // Accuracy & rating trend
  const accuracyTrend = processed
    .filter(g => g.accuracy !== null)
    .map((g, i) => ({ index: i, date: g.date, value: g.accuracy, result: g.result }));

  const ratingTrend = processed.map((g, i) => ({
    index: i,
    date: g.date,
    value: g.rating,
  }));

  // Color stats
  const white = processed.filter(g => g.isWhite);
  const black = processed.filter(g => !g.isWhite);
  const colorStats = { white: groupStats(white), black: groupStats(black) };

  // Time of day (0-23)
  const hourBuckets = {};
  processed.forEach(g => {
    if (!hourBuckets[g.hour])
      hourBuckets[g.hour] = { wins: 0, losses: 0, draws: 0, accuracy: [] };
    const b = hourBuckets[g.hour];
    b[g.result === 'win' ? 'wins' : g.result === 'loss' ? 'losses' : 'draws']++;
    if (g.accuracy !== null) b.accuracy.push(g.accuracy);
  });
  const timeOfDayStats = Object.entries(hourBuckets).map(([h, b]) => {
    const total = b.wins + b.losses + b.draws;
    return {
      hour: parseInt(h),
      total,
      wins: b.wins,
      losses: b.losses,
      draws: b.draws,
      winRate: total ? b.wins / total : null,
      avgAccuracy: avg(b.accuracy),
    };
  }).sort((a, b) => a.hour - b.hour);

  // Day of week (0=Sun … 6=Sat)
  const dayBuckets = {};
  processed.forEach(g => {
    if (!dayBuckets[g.dayOfWeek])
      dayBuckets[g.dayOfWeek] = { wins: 0, losses: 0, draws: 0, total: 0 };
    const b = dayBuckets[g.dayOfWeek];
    b.total++;
    b[g.result === 'win' ? 'wins' : g.result === 'loss' ? 'losses' : 'draws']++;
  });
  const dayOfWeekStats = Object.entries(dayBuckets).map(([d, b]) => ({
    day: parseInt(d),
    ...b,
    winRate: b.total ? b.wins / b.total : null,
  }));

  // Opening stats
  const openingMap = {};
  processed.forEach(g => {
    if (!openingMap[g.opening])
      openingMap[g.opening] = { name: g.opening, wins: 0, losses: 0, draws: 0, accuracy: [] };
    const o = openingMap[g.opening];
    o[g.result === 'win' ? 'wins' : g.result === 'loss' ? 'losses' : 'draws']++;
    if (g.accuracy !== null) o.accuracy.push(g.accuracy);
  });
  const openingStats = Object.values(openingMap)
    .map(o => {
      const total = o.wins + o.losses + o.draws;
      return { ...o, total, winRate: o.wins / total, avgAccuracy: avg(o.accuracy) };
    })
    .filter(o => o.total >= 2)
    .sort((a, b) => b.total - a.total)
    .slice(0, 12);

  // Recent progress: last 10 vs prev 10
  const last10 = processed.slice(-10);
  const prev10 = processed.slice(-20, -10);
  const recentProgress = {
    last10: groupStats(last10),
    prev10: groupStats(prev10),
    hasPrev: prev10.length >= 5,
  };

  // Timeout rate & time pressure
  const timeoutCount = processed.filter(g => g.timeout).length;
  const timePressureCount = processed.filter(g => g.timePressure).length;

  // Overall
  const withAcc = processed.filter(g => g.accuracy !== null);
  const overallAccuracy = avg(withAcc.map(g => g.accuracy));
  const latest = processed[processed.length - 1];
  const first = processed[0];
  const ratingChange = (latest?.rating || 0) - (first?.rating || 0);
  const overall = groupStats(processed);

  const tips = generateTips({
    processed,
    overall,
    overallAccuracy,
    timeoutCount,
    timePressureCount,
    colorStats,
    timeOfDayStats,
    openingStats,
    recentProgress,
    ratingChange,
  });

  return {
    overall,
    overallAccuracy,
    latestRating: latest?.rating,
    ratingChange,
    accuracyTrend,
    ratingTrend,
    colorStats,
    timeOfDayStats,
    dayOfWeekStats,
    openingStats,
    recentProgress,
    timeoutCount,
    timePressureCount,
    timeoutRate: processed.length ? timeoutCount / processed.length : 0,
    tips,
  };
}

const DAY_NAMES = ['Søn', 'Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør'];

function generateTips({
  processed,
  overall,
  overallAccuracy,
  timeoutCount,
  timePressureCount,
  colorStats,
  timeOfDayStats,
  openingStats,
  recentProgress,
  ratingChange,
}) {
  const tips = [];
  const pct = (v) => `${(v * 100).toFixed(0)}%`;

  // --- Accuracy ---
  if (overallAccuracy !== null) {
    if (overallAccuracy < 70) {
      tips.push({
        type: 'danger',
        icon: '⚠️',
        title: 'Lav nøyaktighet – mange blundere',
        text: `Gjennomsnittsnøyaktigheten din er ${overallAccuracy.toFixed(1)}%. Under 70% betyr at du mister store poeng på grove feil.`,
        action: 'Gjør 20–30 taktikkoppgaver daglig (Chess.com Puzzles eller Lichess). Taktikk er den raskeste veien til forbedring.',
      });
    } else if (overallAccuracy < 80) {
      tips.push({
        type: 'warning',
        icon: '📊',
        title: 'Nøyaktigheten kan forbedres',
        text: `Nøyaktigheten din er ${overallAccuracy.toFixed(1)}%. Du mister unødvendige poeng som holder deg tilbake.`,
        action: 'Bruk 15 min daglig på taktikk og sett av tid til å analysere tapte partier.',
      });
    }
  }

  // --- Timeout ---
  if (overall.total >= 10 && timeoutCount / overall.total > 0.12) {
    tips.push({
      type: 'warning',
      icon: '⏱️',
      title: 'Du taper mye på tid',
      text: `${timeoutCount} av ${overall.total} partier (${pct(timeoutCount / overall.total)}) ble tapt på tid. Tidsstyring er et klart problem.`,
      action: 'Spill kortere formater (bullet/blitz) for å trene raskere beslutninger. Øv deg på å spille enkle trekk raskt i stedet for å søke det perfekte.',
    });
  }

  // --- Time pressure (clock < 30s) ---
  if (timePressureCount > 5) {
    tips.push({
      type: 'warning',
      icon: '🕐',
      title: 'Du havner ofte i tidsnød',
      text: `Du har hatt tidsnød (under 30 sek) i minst ${timePressureCount} partier. Dette er et gjentakende mønster.`,
      action: 'Sett et mentalt alarm: hvis klokken går under 1 min, spill automatisk – unngå å tenke lenger enn 5 sek per trekk.',
    });
  }

  // --- Color imbalance ---
  if (colorStats.white.total >= 5 && colorStats.black.total >= 5) {
    const wr = colorStats.white.winRate;
    const br = colorStats.black.winRate;
    if (wr - br > 0.15) {
      tips.push({
        type: 'info',
        icon: '♟️',
        title: `Svakere med svart (${pct(br)} vs ${pct(wr)} med hvit)`,
        text: `Du vinner ${pct(wr)} med hvit, men bare ${pct(br)} med svart – en forskjell på ${pct(wr - br)}.`,
        action: 'Velg ett fast forsvarssystem som svart og lær det grundig – f.eks. Siciliansk, Caro-Kann eller Konges-indisk. Konsistens slår variasjon.',
      });
    } else if (br - wr > 0.15) {
      tips.push({
        type: 'info',
        icon: '♙',
        title: `Svakere med hvit (${pct(wr)} vs ${pct(br)} med svart)`,
        text: `Du vinner ${pct(br)} med svart, men bare ${pct(wr)} med hvit – uventet for de fleste ratingnivåer.`,
        action: 'Bygg et fast hvit-repertoar med ett åpningssystem (f.eks. 1.e4 med Spansk/Italiensk eller 1.d4 med Kongedamen). Forutsigbarhet gir trygghet.',
      });
    }
  }

  // --- Time of day ---
  const significantHours = timeOfDayStats.filter(h => h.total >= 3);
  if (significantHours.length >= 3) {
    const sortedByWr = [...significantHours].sort((a, b) => b.winRate - a.winRate);
    const best = sortedByWr[0];
    const worst = sortedByWr[sortedByWr.length - 1];

    if (best.winRate - worst.winRate > 0.25) {
      tips.push({
        type: 'info',
        icon: '🌞',
        title: `Tidspunkt påvirker resultatet ditt`,
        text: `Du vinner ${pct(best.winRate)} rundt kl. ${best.hour}:00, men bare ${pct(worst.winRate)} rundt kl. ${worst.hour}:00.`,
        action: `Prøv å spille viktige partier rundt klokken ${best.hour}:00. Unngå å spille konkurranse rundt ${worst.hour}:00.`,
      });
    }

    // Late night detection
    const lateGames = significantHours.filter(h => h.hour >= 23 || h.hour <= 3);
    const lateTotal = lateGames.reduce((s, h) => s + h.total, 0);
    const lateWins = lateGames.reduce((s, h) => s + h.wins, 0);
    const dayGames = significantHours.filter(h => h.hour >= 9 && h.hour <= 21);
    const dayTotal = dayGames.reduce((s, h) => s + h.total, 0);
    const dayWins = dayGames.reduce((s, h) => s + h.wins, 0);

    if (lateTotal >= 5 && dayTotal >= 5) {
      const lateWr = lateWins / lateTotal;
      const dayWr = dayWins / dayTotal;
      if (dayWr - lateWr > 0.15) {
        tips.push({
          type: 'warning',
          icon: '🌙',
          title: 'Nattespilling skader deg',
          text: `Du vinner ${pct(dayWr)} på dagtid, men bare ${pct(lateWr)} sent på natten (kl. 23–03). Tretthet er en sterk faktor.`,
          action: 'Unngå rated partier etter klokken 23:00. Hjernen din er ikke på topp, og du betaler med ratingpoeng.',
        });
      }
    }
  }

  // --- Openings: worst performing ---
  const badOpenings = openingStats.filter(o => o.total >= 3 && o.winRate < 0.35);
  if (badOpenings.length) {
    const worst = [...badOpenings].sort((a, b) => a.winRate - b.winRate)[0];
    tips.push({
      type: 'warning',
      icon: '📖',
      title: `Svak åpning: ${worst.name}`,
      text: `Du vinner bare ${pct(worst.winRate)} i ${worst.name} (${worst.total} partier). Dette er noe du kan rette opp raskt.`,
      action: `Se en introduksjonsvideo om ${worst.name} og lær de viktigste planene og fallgruvene. 1–2 timer studie kan snu dette.`,
    });
  }

  // --- Openings: best performing ---
  const goodOpenings = openingStats.filter(o => o.total >= 3 && o.winRate >= 0.6);
  if (goodOpenings.length) {
    const best = [...goodOpenings].sort((a, b) => b.winRate - a.winRate)[0];
    tips.push({
      type: 'success',
      icon: '🌟',
      title: `Sterk åpning: ${best.name}`,
      text: `Imponerende – du vinner ${pct(best.winRate)} med ${best.name} (${best.total} partier)!`,
      action: 'Fortsett å bruke denne. Utforsk dypere varianter for å styrke repertoaret ytterligere.',
    });
  }

  // --- Recent progress ---
  if (recentProgress.hasPrev) {
    const l = recentProgress.last10;
    const p = recentProgress.prev10;
    const accImproving =
      l.avgAccuracy !== null && p.avgAccuracy !== null
        ? l.avgAccuracy - p.avgAccuracy
        : null;
    const wrChange = l.winRate - p.winRate;

    if (accImproving !== null) {
      if (accImproving > 2) {
        tips.push({
          type: 'success',
          icon: '📈',
          title: 'Nøyaktigheten øker!',
          text: `Nøyaktigheten din har steget fra ${p.avgAccuracy.toFixed(1)}% til ${l.avgAccuracy.toFixed(1)}% de siste 10 partiene.`,
          action: 'Hold på treningsrutinen! Du er på rett vei.',
        });
      } else if (accImproving < -3) {
        tips.push({
          type: 'danger',
          icon: '📉',
          title: 'Tilbakegang i nøyaktighet',
          text: `Nøyaktigheten din har falt fra ${p.avgAccuracy.toFixed(1)}% til ${l.avgAccuracy.toFixed(1)}% de siste 10 partiene.`,
          action: 'Ta en dag eller to pause fra partier. Gjør taktikkoppgaver i stedet og kom tilbake frisk.',
        });
      }
    } else if (wrChange > 0.15) {
      tips.push({
        type: 'success',
        icon: '📈',
        title: `Vinnraten øker (${pct(p.winRate)} → ${pct(l.winRate)})`,
        text: 'De siste 10 partiene dine er klart bedre enn de forrige 10.',
        action: 'Bra jobbet! Analyser hva du gjør riktig og bygg videre på det.',
      });
    } else if (wrChange < -0.15) {
      tips.push({
        type: 'warning',
        icon: '📉',
        title: `Vinnraten har sunket (${pct(p.winRate)} → ${pct(l.winRate)})`,
        text: 'De siste 10 partiene dine er svakere enn de forrige 10.',
        action: 'Analyser et par av de tapte partiene for å finne gjentagende feil. Variasjon i åpning eller tidsnød?',
      });
    }
  }

  // --- Rating change ---
  if (ratingChange <= -75) {
    tips.push({
      type: 'danger',
      icon: '🆘',
      title: `Rating har falt ${Math.abs(ratingChange)} poeng`,
      text: 'En stor ratingnedgang kan skyldes tretthet, tilpassingsproblemer eller tap av motivasjon.',
      action: 'Ta en pause fra rated partier. Spill urated, fokuser på taktikk og komme tilbake med nytt overskudd.',
    });
  } else if (ratingChange >= 75) {
    tips.push({
      type: 'success',
      icon: '🏆',
      title: `Fantastisk! +${ratingChange} ratingpoeng`,
      text: 'En solid ratingøkning viser at treningen din gir resultater.',
      action: 'Sett deg et nytt mål og fortsett fremgangen med de samme gode vanene.',
    });
  }

  // Fallback encouragement
  if (!tips.length) {
    tips.push({
      type: 'info',
      icon: '♟️',
      title: 'Solid statistikk',
      text: 'Ingen åpenbare svakheter – du spiller bra og konsekvent.',
      action: 'Dypdykk i åpningsrepertoaret ditt og studer klassiske endespill for å nå neste nivå.',
    });
  }

  return tips;
}

export { DAY_NAMES };
