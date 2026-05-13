const BASE = 'https://api.chess.com/pub/player';

export async function fetchPlayerProfile(username) {
  const res = await fetch(`${BASE}/${encodeURIComponent(username)}`);
  if (res.status === 404) throw new Error('Spilleren ble ikke funnet på Chess.com');
  if (!res.ok) throw new Error(`Feil ved henting av profil (HTTP ${res.status})`);
  return res.json();
}

export async function fetchPlayerGames(username, months = 3, onProgress) {
  const games = [];
  const now = new Date();

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    onProgress?.(`Henter ${year}/${month}…`);

    try {
      const res = await fetch(`${BASE}/${encodeURIComponent(username)}/games/${year}/${month}`);
      if (res.status === 404) continue;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      games.push(...(data.games || []));
    } catch {
      // skip months that fail
    }
  }

  return games
    .filter(g => g.rules === 'chess')
    .sort((a, b) => a.end_time - b.end_time);
}
