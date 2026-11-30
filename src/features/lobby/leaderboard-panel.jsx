import React, { useEffect, useState } from 'react';
import { number, signed } from '../../shared/format.js';
import { deviceTag } from '../../shared/local-profile.js';
import { Dialog } from '../../shared/ui/dialog.jsx';

// 첫 화면의 이달의 명예의 전당. 혼자 하기에서 퇴근할 때 올린 기록만, 근무 시간별로 따로 겨룬다(최고 수익률 순, 상위 10명).
// 이름 옆 #숫자는 기기 꼬리표라 같은 이름도 구분되고, 이 기기의 꼬리표와 같으면 (나)로 표시한다. 매달 1일 새로 시작한다.
const percent = value => signed(value, result => result.toFixed(2) + '%');
const podium = [
  'bg-amber-400 text-amber-950', 'bg-slate-300 text-slate-900', 'bg-orange-300 text-orange-950',
];

function RankingRows({ entries, minutes, me, myTag }) {
  return <ol className="grid gap-1.5" start={entries[0]?.rank ?? 1} aria-label={minutes + '분 순위'}>
    {entries.map(row => {
      const mine = row.name === me && row.tag === myTag;
      return <li key={row.rank} className={'grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-3 py-2 ' +
        (mine ? 'bg-indigo-50 ring-1 ring-indigo-200 dark:bg-[var(--dark-selection)] dark:ring-indigo-800'
          : row.rank <= 3 ? 'bg-ui-subtle' : '')}>
        <span aria-label={row.rank + '위'} className={'grid size-8 place-items-center rounded-full text-sm font-extrabold tabular-nums ' +
          (podium[row.rank - 1] ?? 'bg-ui-muted text-ui-secondary')}>{row.rank}</span>
        <span className="min-w-0">
          <span className="block truncate font-bold">{row.name}<span className="ml-0.5 text-xs font-medium text-ui-caption">#{row.tag}</span>{mine && <span className="ml-1 text-xs font-semibold text-ui-secondary">(나)</span>}</span>
          <span className="block text-xs text-ui-secondary tabular-nums">
            평균 {percent(row.averageReturnPercent)} · {number(row.games)}판
          </span>
        </span>
        <span className={'text-right text-base font-extrabold tabular-nums ' +
          (row.bestReturnPercent > 0 ? 'text-rose-700 dark:text-rose-300' : row.bestReturnPercent < 0 ? 'text-blue-700 dark:text-blue-300' : '')}>
          {percent(row.bestReturnPercent)}
        </span>
      </li>;
    })}
  </ol>;
}

export function LeaderboardPanel({ durations, minutes, onMinutes, boards, month, me, connected, error, onRetry,
  pageResult, pageError, onPage }) {
  const [myTag, setMyTag] = useState(null);
  const [page, setPage] = useState(null);
  useEffect(() => { deviceTag().then(setMyTag, () => setMyTag(null)); }, []);
  const monthLabel = month ? Number(month.split('-')[1]) + '월' : '이달';
  const board = boards?.find(board => board.minutes === minutes);
  const entries = board?.entries ?? [];
  const loadError = error || (!connected && !boards ? '서버에 연결되면 순위를 불러와요.' : '');
  const currentPage = pageResult?.page === page && pageResult?.board.minutes === minutes ? pageResult.board : null;

  function loadPage(nextPage) {
    if (onPage(nextPage)) setPage(nextPage);
  }

  return <section aria-labelledby="leaderboard-title" className="panel leaderboard-panel p-4 sm:p-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id="leaderboard-title" className="text-xl font-extrabold tracking-tight">{monthLabel} 명예의 전당</h2>
        <p className="mt-1 text-sm text-ui-secondary">혼자 하기에서 올린 최고 수익률 · 매달 1일에 새로 시작해요</p>
      </div>
      <div role="group" aria-label="근무 시간" className="segments">
        {durations.map(duration => <button key={duration} type="button" aria-pressed={minutes === duration}
          onClick={() => onMinutes(duration)}>{duration}분</button>)}
      </div>
    </header>

    <div className="mt-4">
      {boards ? (entries.length ? <RankingRows entries={entries} minutes={minutes} me={me} myTag={myTag} />
        : <p role="status" className="rounded-lg bg-ui-subtle py-8 text-center text-sm text-ui-secondary">
          {monthLabel} {minutes}분 기록이 아직 없어요. 첫 주인공이 되어 보세요!
        </p>)
        : loadError ? <div className="space-y-3 py-6 text-center">
          <p role="alert" className="text-sm text-ui-secondary">{loadError}</p>
          {connected && <button type="button" className="control" onClick={onRetry}>다시 불러오기</button>}
        </div>
          : <p role="status" className="py-8 text-center text-sm text-ui-secondary">순위를 불러오는 중…</p>}
    </div>
    {board?.hasMore && <div className="mt-3 flex justify-end">
      <button type="button" className="control min-h-11 text-sm" aria-haspopup="dialog" disabled={!connected}
        onClick={() => loadPage(1)}>전체 순위 보기</button>
    </div>}
    {page !== null && <Dialog id="full-rankings" title={minutes + '분 전체 순위'}
      width="36rem" onDismiss={() => setPage(null)}>
      <div className="space-y-3 p-4">
        {currentPage ? (currentPage.entries.length ? <div key={page}
          className="max-h-[min(55dvh,28rem)] overflow-y-auto px-1"
          role="region" tabIndex={0} aria-label="전체 순위 목록">
          <RankingRows entries={currentPage.entries} minutes={minutes} me={me} myTag={myTag} />
        </div> : <p role="status" className="py-4 text-center text-sm text-ui-secondary">이 페이지에 순위가 없어요.</p>)
          : pageError || !connected ? <div className="space-y-3 py-4 text-center">
            <p role="alert" className="text-sm text-ui-secondary">{pageError || '서버에 연결되면 순위를 불러올 수 있어요.'}</p>
            <button type="button" className="control" disabled={!connected} onClick={() => loadPage(page)}>다시 시도</button>
          </div> : <p role="status" className="py-4 text-center text-sm text-ui-secondary">순위를 불러오는 중…</p>}
        <nav aria-label="순위 페이지" className="flex items-center justify-between gap-3 border-t border-ui-border pt-3">
          <button type="button" className="control min-h-11" disabled={!connected || page === 1 || (!currentPage && !pageError)}
            onClick={() => loadPage(page - 1)}>이전</button>
          <span aria-live="polite" className="text-sm text-ui-secondary">{page}페이지</span>
          <button type="button" className="control min-h-11" disabled={!connected || !currentPage?.hasMore}
            onClick={() => loadPage(page + 1)}>다음</button>
        </nav>
      </div>
    </Dialog>}
  </section>;
}
