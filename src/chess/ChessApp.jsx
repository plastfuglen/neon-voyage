import { useState, useCallback } from 'react';
import { fetchPlayerProfile, fetchPlayerGames } from './api.js';
import { processGames, analyzeGames } from './analysis.js';
import Dashboard from './components/Dashboard.jsx';

const TIME_CONTROLS = [
  { value: 'all', label: 'Alle formater' },
  { value: 'bullet', label: 'Bullet' },
  { value: 'blitz', label: 'Blitz' },
  { value: 'rapid', label: 'Rapid' },
  { value: 'daily', label: 'Daily' },
];

const MONTH_OPTIONS = [
  { value: 1, label: '1 måned' },
  { value: 3, label: '3 måneder' },
  { value: 6, label: '6 måneder' },
  { value: 12, label: '12 måneder' },
];

function LoadingScreen({ message }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6" style={{ background: '#08080f' }}>
      <div className="text-5xl animate-pulse">♟️</div>
      <div className="text-center">
        <div className="text-white/80 text-lg font-semibold mb-2">Analyserer partier…</div>
        <div className="text-white/40 text-sm">{message}</div>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-[#00d4ff]"
            style={{ animation: `bounce 1s ${i * 0.2}s infinite` }}
          />
        ))}
      </div>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function InputField({ label, ...props }) {
  return (
    <div>
      <label className="block text-xs text-white/50 uppercase tracking-widest mb-1.5">{label}</label>
      <input
        {...props}
        className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-[#00d4ff]/60 focus:bg-white/8 transition-all text-sm"
      />
    </div>
  );
}

function SelectField({ label, options, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-white/50 uppercase tracking-widest mb-1.5">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4ff]/60 transition-all text-sm appearance-none cursor-pointer"
        style={{ background: 'rgba(255,255,255,0.05)' }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#12121f', color: '#fff' }}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ChessApp() {
  const [phase, setPhase] = useState('form'); // 'form' | 'loading' | 'dashboard'
  const [username, setUsername] = useState('');
  const [timeControl, setTimeControl] = useState('all');
  const [months, setMonths] = useState(3);
  const [loadMsg, setLoadMsg] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAnalyze = useCallback(async (e) => {
    e.preventDefault();
    const uname = username.trim();
    if (!uname) return;

    setError('');
    setPhase('loading');
    setLoadMsg('Sjekker spillerprofil…');

    try {
      const [profile, rawGames] = await Promise.all([
        fetchPlayerProfile(uname),
        fetchPlayerGames(uname, months, setLoadMsg),
      ]);

      setLoadMsg('Prosesserer data…');
      const processed = processGames(rawGames, uname, timeControl);

      if (!processed.length) {
        setError(`Fant ingen ${timeControl !== 'all' ? timeControl + '-' : ''}partier for "${uname}" de siste ${months} månedene.`);
        setPhase('form');
        return;
      }

      const analysis = analyzeGames(processed);
      setResult({ profile, analysis, processed, username: uname });
      setPhase('dashboard');
    } catch (err) {
      setError(err.message || 'Noe gikk galt. Prøv igjen.');
      setPhase('form');
    }
  }, [username, timeControl, months]);

  if (phase === 'loading') return <LoadingScreen message={loadMsg} />;

  if (phase === 'dashboard' && result) {
    return (
      <Dashboard
        username={result.username}
        profile={result.profile}
        analysis={result.analysis}
        processed={result.processed}
        onReset={() => setPhase('form')}
      />
    );
  }

  // Form
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: '#08080f' }}>
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(0,212,255,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">♟️</div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Sjakk-Lærer</h1>
          <p className="text-white/40 text-sm leading-relaxed">
            Analyser Chess.com-partiene dine og finn ut<br />
            nøyaktig hvor du driter deg ut – og hvordan du kan bli bedre.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/3 p-6 space-y-4 backdrop-blur">
            <InputField
              label="Chess.com-brukernavn"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="f.eks. MagnusCarlsen"
              autoFocus
              required
              autoComplete="off"
              spellCheck={false}
            />
            <SelectField
              label="Tidsformat"
              options={TIME_CONTROLS}
              value={timeControl}
              onChange={setTimeControl}
            />
            <SelectField
              label="Periode"
              options={MONTH_OPTIONS}
              value={months}
              onChange={v => setMonths(parseInt(v))}
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#ff3366]/30 bg-[#ff3366]/8 px-4 py-3 text-sm text-[#ff6688]">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-all duration-200 hover:opacity-90 active:scale-98"
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #0099cc)',
              color: '#fff',
              boxShadow: '0 0 24px rgba(0,212,255,0.25)',
            }}
          >
            Analyser partier →
          </button>
        </form>

        {/* Features list */}
        <div className="mt-10 grid grid-cols-2 gap-3">
          {[
            { icon: '📊', text: 'Nøyaktighet over tid' },
            { icon: '🕐', text: 'Klokkeslett-analyse' },
            { icon: '📖', text: 'Åpningsstatistikk' },
            { icon: '📈', text: 'Fremgang siste 10 partier' },
            { icon: '⚠️', text: 'Personlige svakheter' },
            { icon: '💡', text: 'Konkrete øvetips' },
          ].map(f => (
            <div key={f.text} className="flex items-center gap-2 text-xs text-white/40">
              <span>{f.icon}</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center text-[10px] text-white/20">
          Henter data direkte fra Chess.com sitt offentlige API
        </div>
      </div>
    </div>
  );
}
