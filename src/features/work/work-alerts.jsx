import React from 'react';
import { won } from '../../shared/format.js';
import { Icon, faBolt, faUserTie } from '../../shared/ui/icon.jsx';

// 업무 창·주식 창 어디서든 보이는 업무 알림: 긴급 업무 남은 시간과 놓쳤을 때의 패널티,
// 특명 업무 제안(받기·거절)과 진행 중인 특명의 남은 시간·실패 패널티.
export function WorkAlerts({ desk, second, connected, send }) {
  if (!desk || second == null) return null;
  const urgentLeft = desk.urgentUntilSecond >= 0 ? Math.max(0, desk.urgentUntilSecond - second) : null;
  const offerLeft = desk.missionOfferUntilSecond >= 0 ? Math.max(0, desk.missionOfferUntilSecond - second) : null;
  const missionLeft = desk.missionUntilSecond >= 0 ? Math.max(0, desk.missionUntilSecond - second) : null;
  if (urgentLeft === null && offerLeft === null && missionLeft === null) return null;
  const chip = 'flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm';
  return <div className="space-y-2" role="status" aria-live="polite">
    {urgentLeft !== null && <p className={chip + ' border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100'}>
      <span className="font-bold"><Icon icon={faBolt} /> 부장님: "급한 건이야!" 긴급 업무 {urgentLeft}초</span>
      <span>끝내면 수당 2배</span>
      <span className="font-semibold">놓치면 업무 게이지 +15</span>
    </p>}
    {offerLeft !== null && <div className={chip + ' border-violet-300 bg-violet-50 text-violet-950 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-100'}>
      <span className="font-bold"><Icon icon={faUserTie} /> 부장님: "자네, 특명이야." {offerLeft}초 안에 고르기</span>
      <span>90초 안에 풀면 {won(desk.missionRewardWon)} + 기밀 정보</span>
      <span className="font-semibold">받고 못 풀면 감봉 {won(desk.missionFineWon)} · 게이지 +25</span>
      <span className="ml-auto flex gap-2">
        <button type="button" className="rounded-md border border-violet-300 px-2.5 py-1 font-semibold dark:border-violet-700"
          disabled={!connected} onClick={() => send('MISSION DECLINE')}>거절</button>
        <button type="button" className="primary-action rounded-md px-2.5 py-1 font-bold"
          disabled={!connected} onClick={() => send('MISSION ACCEPT')}>받기</button>
      </span>
    </div>}
    {missionLeft !== null && <p className={chip + ' border-violet-300 bg-violet-50 text-violet-950 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-100'}>
      <span className="font-bold"><Icon icon={faUserTie} /> 특명 업무 {missionLeft}초</span>
      <span>업무 창에서 풀면 {won(desk.missionRewardWon)} + 기밀 정보</span>
      <span className="font-semibold">시간이 지나거나 포기하면 감봉 {won(desk.missionFineWon)} · 게이지 +25</span>
    </p>}
  </div>;
}
