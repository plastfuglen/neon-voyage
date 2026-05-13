import { LineChart, WinBar, TimeHeatmap, DayOfWeekChart, CompareBar } from './Charts.jsx';
import TipsPanel from './TipsPanel.jsx';

function StatCard({ label, value, sub, color = '#00d4ff', small = false }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/4 p-4">
      <div className="text-xs text-white/50 mb-1 uppercase tracking-wider">{label}</div>
      <div className={`font-bold leading-none mb-1 ${small ? 'text-2xl' : 'text-3xl'}`} style={{ color }}>
        {value ?? '–'}
      </div>
      {sub && <div className="text-xs text-white/40">{sub}</div>}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h2 className="text-sm font-semibold uppercase tracking-widest text-white/50 mb-3 flex items-center gap-2">
      <span className="w-4 h-px bg-white/20" />
      {children}
      <span className="flex-1 h-px bg-white/10" />
    </h2>
  );
}

function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-white/10 bg-white/4 p-4 ${className}`}>
      {children}
    </div>
  );
}

function ColorStat({ label, stats, color }) {
  if (!stats.total) return null;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs text-white/50">{label}</span>
        <span className="text-sm font-bold" style={{ color }}>
          {(stats.winRate * 100).toFixed(0)}% seier
        </span>
      </div>
      <WinBar wins={stats.wins} draws={stats.draws} losses={stats.losses} />
      <div className="flex justify-between text-[10px] text-white/40 mt-1">
        <span>{stats.wins}S / {stats.draws}R / {stats.losses}T</span>
        <span>{stats.total} partier{stats.avgAccuracy != null ? ` · ${stats.avgAccuracy.toFixed(1)}% nøy.` : ''}</span>
      </div>
    </div>
  );
}

function OpeningRow({ o, rank }) {
  const colors = ['#ffd700', '#c0c0c0', '#cd7f32'];
  return (
    <div className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
      <span className="text-xs w-4 text-center shrink-0" style={{ color: colors[rank] || 'rgba(255,255,255,0.3)' }}>
        {rank < 3 ? ['①', '②', '③'][rank] : rank + 1}
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-white/80 truncate">{o.name}</div>
        <div className="text-[10px] text-white/35">{o.total} partier{o.avgAccuracy != null ? ` · ${o.avgAccuracy.toFixed(1)}% nøy.` : ''}</div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-sm font-bold" style={{
          color: o.winRate >= 0.55 ? '#00ff88' : o.winRate >= 0.45 ? '#ffd700' : '#ff3366'
        }}>
          {(o.winRate * 100).toFixed(0)}%
        </div>
        <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden mt-0.5">
          <div className="h-full rounded-full" style={{
            width: `${o.winRate * 100}%`,
            background: o.winRate >= 0.55 ? '#00ff88' : o.winRate >= 0.45 ? '#ffd700' : '#ff3366'
          }} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ username, profile, analysis, processed, onReset }) {
  const { overall, overallAccuracy, latestRating, ratingChange, accuracyTrend, ratingTrend,
    colorStats, timeOfDayStats, dayOfWeekStats, openingStats, recentProgress,
    timeoutCount, timePressureCount, timeoutRate, tips } = analysis;

  const ratingColor = ratingChange > 0 ? '#00ff88' : ratingChange < 0 ? '#ff3366' : '#ffd700';

  return (
    <div className="min-h-screen" style={{ background: '#08080f' }}>
      {/* Header */}
      <div className="border-b border-white/10 bg-white/3">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <span className="text-2xl">♟️</span>
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <h1 className="text-xl font-bold text-white">{username}</h1>
              {profile?.title && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-[#ffd700]/20 text-[#ffd700] font-bold">
                  {profile.title}
                </span>
              )}
            </div>
            <div className="text-xs text-white/40">
              {overall.total} partier analysert
              {latestRating ? ` · Rating ${latestRating}` : ''}
            </div>
          </div>
          <button
            onClick={onReset}
            className="text-xs text-white/40 hover:text-white/70 transition-colors px-3 py-1.5 rounded border border-white/10 hover:border-white/20"
          >
            ← Tilbake
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Partier"
            value={overall.total}
            sub={`${overall.wins}S / ${overall.draws}R / ${overall.losses}T`}
          />
          <StatCard
            label="Vinnrate"
            value={`${(overall.winRate * 100).toFixed(0)}%`}
            sub={`${overall.wins} seire`}
            color={overall.winRate >= 0.5 ? '#00ff88' : '#ff3366'}
          />
          <StatCard
            label="Snitt nøyaktighet"
            value={overallAccuracy != null ? `${overallAccuracy.toFixed(1)}%` : '–'}
            sub={overallAccuracy != null ? (
              overallAccuracy >= 85 ? 'Meget bra' :
              overallAccuracy >= 75 ? 'Bra' :
              overallAccuracy >= 65 ? 'OK' : 'Trenger øvelse'
            ) : 'Ingen data'}
            color={overallAccuracy == null ? '#666' :
              overallAccuracy >= 85 ? '#00ff88' :
              overallAccuracy >= 75 ? '#00d4ff' :
              overallAccuracy >= 65 ? '#ffd700' : '#ff3366'}
          />
          <StatCard
            label="Rating endring"
            value={ratingChange !== 0 ? `${ratingChange > 0 ? '+' : ''}${ratingChange}` : '±0'}
            sub={latestRating ? `Nå: ${latestRating}` : ''}
            color={ratingColor}
          />
        </div>

        {/* Accuracy trend */}
        {accuracyTrend.length >= 3 && (
          <div>
            <SectionTitle>Nøyaktighet over tid</SectionTitle>
            <Card>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-white/60">Nøyaktighet per parti (grønn=seier, rød=tap, gul=remis)</span>
              </div>
              <LineChart data={accuracyTrend} yMin={40} yMax={100} color="#00d4ff" label="%" />
            </Card>
          </div>
        )}

        {/* Rating trend */}
        {ratingTrend.length >= 5 && (
          <div>
            <SectionTitle>Rating-utvikling</SectionTitle>
            <Card>
              <LineChart
                data={ratingTrend}
                yMin={Math.min(...ratingTrend.map(d => d.value)) - 20}
                yMax={Math.max(...ratingTrend.map(d => d.value)) + 20}
                color="#ffd700"
                label=""
                showDots={false}
              />
            </Card>
          </div>
        )}

        {/* Color stats + Recent progress */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Color performance */}
          <div>
            <SectionTitle>Hvit vs. Svart</SectionTitle>
            <Card className="space-y-4">
              <ColorStat label="Med hvite brikker" stats={colorStats.white} color="#f5f5f5" />
              <ColorStat label="Med svarte brikker" stats={colorStats.black} color="#aaa" />
            </Card>
          </div>

          {/* Recent progress */}
          <div>
            <SectionTitle>Fremgang (siste 10 vs. forrige 10)</SectionTitle>
            <Card className="space-y-3">
              {recentProgress.hasPrev ? (
                <>
                  <CompareBar
                    label="Vinnrate"
                    last10={recentProgress.last10.winRate * 100}
                    prev10={recentProgress.prev10.winRate * 100}
                    formatValue={v => `${v.toFixed(0)}%`}
                  />
                  {recentProgress.last10.avgAccuracy != null && (
                    <CompareBar
                      label="Snitt nøyaktighet"
                      last10={recentProgress.last10.avgAccuracy}
                      prev10={recentProgress.prev10.avgAccuracy}
                      formatValue={v => `${v.toFixed(1)}%`}
                    />
                  )}
                  <CompareBar
                    label="Tap på tid"
                    last10={recentProgress.last10.losses}
                    prev10={recentProgress.prev10.losses}
                    formatValue={v => `${v}`}
                    higherIsBetter={false}
                  />
                  <div className="pt-1 text-xs text-white/40">
                    Blå = siste 10 · Grå = forrige 10
                  </div>
                </>
              ) : (
                <div className="text-sm text-white/40 text-center py-4">
                  Trenger minst 20 partier for sammenligning
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Time of day heatmap */}
        <div>
          <SectionTitle>Vinnrate etter klokkeslett</SectionTitle>
          <Card>
            <TimeHeatmap data={timeOfDayStats} />
          </Card>
        </div>

        {/* Day of week */}
        {dayOfWeekStats.length >= 3 && (
          <div>
            <SectionTitle>Aktivitet per ukedag</SectionTitle>
            <Card>
              <DayOfWeekChart data={dayOfWeekStats} />
            </Card>
          </div>
        )}

        {/* Timeout stats */}
        {timeoutCount > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatCard
              label="Tap på tid"
              value={timeoutCount}
              sub={`${(timeoutRate * 100).toFixed(0)}% av partiene`}
              color={timeoutRate > 0.15 ? '#ff3366' : '#ffd700'}
              small
            />
            {timePressureCount > 0 && (
              <StatCard
                label="Tidsnød-situasjoner"
                value={timePressureCount}
                sub="Under 30 sek på klokken"
                color="#ff9500"
                small
              />
            )}
          </div>
        )}

        {/* Openings */}
        {openingStats.length > 0 && (
          <div>
            <SectionTitle>Åpningsstatistikk (min. 2 partier)</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card>
                <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">Mest spilte</div>
                {openingStats.slice(0, 6).map((o, i) => (
                  <OpeningRow key={o.name} o={o} rank={i} />
                ))}
              </Card>
              <Card>
                <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">Etter vinnrate</div>
                {[...openingStats].sort((a, b) => b.winRate - a.winRate).slice(0, 6).map((o, i) => (
                  <OpeningRow key={o.name} o={o} rank={i} />
                ))}
              </Card>
            </div>
          </div>
        )}

        {/* Tips */}
        <div>
          <SectionTitle>Personlige tips & anbefalinger</SectionTitle>
          <TipsPanel tips={tips} />
        </div>

        {/* Recent games mini table */}
        {processed.length > 0 && (
          <div>
            <SectionTitle>Siste 20 partier</SectionTitle>
            <Card>
              <div className="space-y-1">
                {[...processed].reverse().slice(0, 20).map((g, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs py-1 border-b border-white/5 last:border-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      g.result === 'win' ? 'bg-[#00ff88]' :
                      g.result === 'loss' ? 'bg-[#ff3366]' : 'bg-[#ffd700]'
                    }`} />
                    <span className="text-white/40 w-20 shrink-0">{g.date}</span>
                    <span className="text-white/30 w-5 shrink-0 text-center">{g.isWhite ? '♙' : '♟'}</span>
                    <span className="flex-1 text-white/60 truncate">{g.opening}</span>
                    <span className="text-white/30 w-12 text-right shrink-0">
                      {g.accuracy != null ? `${g.accuracy.toFixed(0)}%` : ''}
                    </span>
                    <span className="text-white/30 w-8 text-right shrink-0">{g.opponentRating}</span>
                    {g.timeout && <span className="text-[#ff9500]" title="Tap på tid">⏱</span>}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}
