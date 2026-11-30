import React from 'react';

// 숫자에 조사 "(으)로"를 붙인다(60으로, 85로).
const withRo = number => number + ([1, 2, 4, 5, 7, 8, 9].includes(number % 10) ? '로' : '으로');

// limit: 업무 게이지 한도(부장님 기분이 나쁘면 100보다 작다). 한도 밖은 빗금으로 막아 게이지가 줄어든 게 보이게 한다.
function Gauge({ label, value, volume = false, compact = false, meterLabel = label, limit = 100 }) {
  const max = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 100)) : 100;
  const level = Number.isFinite(value) ? Math.max(0, Math.min(value, max)) : null;
  const shrunk = max < 100;
  const color = level >= max * 0.7 ? 'bg-rose-600' : level >= max * 0.4 ? 'bg-amber-500' : volume ? 'bg-blue-600 dark:bg-[var(--dark-action)]' : 'bg-indigo-600 dark:bg-[var(--dark-safe)]';
  return <div className={compact
    ? "col-span-2 grid min-w-0 grid-cols-subgrid items-center"
    : "min-w-0 space-y-1"}>
    <div className={'text-xs leading-tight ' + (compact ? 'min-w-0 text-right' : 'flex justify-between gap-2')}>
      <span className={'truncate font-medium text-ui-secondary ' + (compact ? 'block max-w-[3.25rem]' : '')}
        title={compact ? label : undefined}>{label}</span>
      {!compact && <span className="font-semibold tabular-nums">
        {level ?? '—'}{shrunk && <span className="text-rose-600 dark:text-rose-400"> / {max}</span>}
      </span>}
    </div>
    <div className={'relative overflow-hidden rounded-full bg-ui-track ' + (compact ? 'h-1' : shrunk ? 'h-2' : 'h-1.5')}
      role="meter" aria-label={meterLabel} aria-valuemin={0} aria-valuemax={max}
      aria-valuenow={level ?? 0} aria-valuetext={volume && level === null ? '마이크 꺼짐' : shrunk ? `${level ?? 0} / 한도 ${max}` : undefined}>
      <div className={'h-full rounded-full transition-[width] duration-150 ' + color} style={{ width: (level ?? 0) + '%' }} />
      <div aria-hidden="true" className="gauge-locked absolute inset-y-0 right-0 transition-[width] duration-700 ease-out"
        style={{ width: (100 - max) + '%' }} />
    </div>
    {shrunk && !compact && <p className="text-[11px] leading-tight text-rose-600 dark:text-rose-400">
      부장님이 화가 나서 한도가 {withRo(max)} 줄었어요</p>}
  </div>;
}

export function GameGauges({ game }) {
  const you = game.room?.youLabel;
  const levels = game.micLevels ?? {};
  const others = (game.room?.members ?? []).filter(member => member.label !== you);
  return <section className="game-gauges grid min-w-0 items-center gap-x-3 gap-y-2 rounded-lg border border-ui-border bg-ui-subtle p-3"
    aria-label="업무 및 마이크 게이지">
    <Gauge label="내 업무 게이지" value={game.market?.suspicion} limit={game.market?.suspicionLimit} />
    {!game.room?.solo && <div className="game-volume-meters grid min-w-0 grid-cols-[fit-content(3.25rem)_minmax(0,1fr)_fit-content(3.25rem)_minmax(0,1fr)] gap-x-1 gap-y-1.5"
      role="group" aria-label="마이크 볼륨">
      <Gauge label="내 볼륨" meterLabel="내 마이크 볼륨" value={levels[you]} volume compact />
      {others.map(member => <Gauge key={member.label} label={member.label} meterLabel={member.label + ' 마이크 볼륨'}
        value={member.online ? levels[member.label] : undefined} volume compact />)}
    </div>}
  </section>;
}
