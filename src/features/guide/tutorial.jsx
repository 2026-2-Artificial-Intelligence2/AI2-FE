import React, { useEffect } from 'react';
import { signed, won } from '../../shared/format.js';
import { TutorialOverlay } from './tutorial-overlay.jsx';

const lessons = {
  WORK: {
    title: '업무로 돈 벌기',
    text: <>업무를 끝내면 <strong>현금이 늘고 업무 게이지가 내려가요</strong>. 퇴근할 때는 현금과 주식 가치를 더하고 빚을 뺀 <strong>순자산</strong>으로 순위를 매겨요.</>,
    action: '표에 적힌 금액을 더해 합계에 입력하고 업무를 제출하세요.',
    target: '#work-sheet',
  },
  OPEN_MARKET: {
    title: '수당 확인하고 주식 창 열기',
    text: <><strong>업무 수당</strong>이 현금에 들어왔어요. 거래하지 않고 업무 수당만 모아도 <strong>순자산</strong>을 늘릴 수 있어요.</>,
    action: '주식으로를 눌러 주식 창을 여세요.',
    target: '#switchView',
  },
  SELECT_STOCK: {
    title: '종목과 차트 읽기',
    text: <><strong>종목</strong>은 거래할 회사예요. <strong>현재가</strong>는 지금 주식 1주의 가격이고, <strong>차트</strong>를 보면 그 가격이 시간에 따라 어떻게 변했는지 알 수 있어요.</>,
    action: '종목 목록에서 강조된 회사를 누르세요.',
  },
  BUY: {
    title: '1주 매수하기',
    text: <><strong>매수는 주식을 사는</strong> 거예요. 매수하면 가진 현금이 줄고 보유 수량이 늘어요. 살 때와 팔 때 모두 <strong>거래 수수료</strong>가 붙어요.</>,
    action: '예상 금액을 보고 매수 주문을 눌러 1주를 사세요.',
  },
  HOLDINGS: {
    title: '내가 가진 주식 확인하기',
    text: <>미리 본 금액은 예상치예요. 주문이 실제로 거래된 것을 <strong>체결</strong>이라고 하고, <strong>보유 종목</strong>에서 내가 가진 주식 수를 확인할 수 있어요.</>,
    action: '보유 종목을 눌러 1주가 들어왔는지 확인하세요.',
  },
  RUMOR: {
    title: '찌라시로 가격이 움직일 때',
    text: <><strong>찌라시</strong>는 사실인지 <strong>확인되지 않은 소문</strong>이에요. 소문을 들은 사람들이 먼저 사고팔면서 속보가 나기 전에도 가격이 움직일 수 있어요.</>,
    action: '찌라시가 뜨면 뉴스 알림함에서 내용을 확인하세요.',
    target: '[aria-label="뉴스 알림함"][aria-expanded]',
  },
  NEWS: {
    title: '속보와 찌라시 비교하기',
    text: <><strong>속보</strong>는 공식 소식을 전해요. 소문과 다른 내용이 나오면 <strong>가격 흐름이 뒤집힐 수 있어요</strong>. 소문이 맞아도 이미 가격에 반영됐을 수 있어요.</>,
    action: '속보가 뜨면 뉴스 알림함에서 두 소식을 비교하고 현재가를 살펴보세요.',
    target: '[aria-label="뉴스 알림함"][aria-expanded]',
  },
  BOSS: {
    title: '부장님이 가까이 오면',
    text: <><strong>발소리와 방향 표시</strong>는 부장님이 가까이 있다는 단서예요. 살펴볼 때 <strong>주식 창을 띄우고 있으면 들킬 수 있어요</strong>.</>,
    action: '발소리 표시를 본 뒤 업무로를 눌러 돌아가세요.',
    target: '#switchView',
  },
  WORK_AGAIN: {
    title: '업무 게이지 낮추기',
    text: <>업무를 오래 미루면 게이지가 차고, <strong>한도</strong>에 닿으면 업무 창에 있어도 불려갈 수 있어요. <strong>업무를 한 건 내면 게이지가 내려가요</strong>.</>,
    action: '합계를 입력해 업무를 한 건 더 제출하세요.',
    target: '#work-sheet',
  },
  LOOK: {
    title: '주변 보기',
    text: <>업무를 제출했다면 잠깐 사무실을 둘러볼 수 있어요. <strong>화면을 끌어</strong> 부장님이 어디 있는지 보고 <strong>모니터 보기</strong>로 돌아오세요.</>,
    action: '주변 보기를 눌러 사무실을 둘러보세요.',
    target: '#look',
  },
  REOPEN_MARKET: {
    title: '보유한 주식 팔러 가기',
    text: <>업무 화면으로 돌아와도 <strong>아까 산 주식은 계좌에 남아요</strong>. 이제 주식 창에서 그 주식을 팔아 봐요.</>,
    action: '주식으로를 눌러 돌아가세요.',
    target: '#switchView',
  },
  SELL: {
    title: '1주 매도하기',
    text: <><strong>매도는 가진 주식을 파는</strong> 거예요. 주식이 현금으로 바뀌고 받은 돈에서 <strong>수수료가 빠져요</strong>.</>,
    action: '매도 탭을 고른 뒤 매도 주문을 눌러 1주를 파세요.',
    target: '.market-order .sell',
  },
  TRADES: {
    title: '수수료를 반영한 손익 확인',
    text: <><strong>매도 수령액에서 매수 비용을 뺀 금액</strong>이 이번 거래의 손익이에요. 주식을 팔고 나면 이 금액은 이후 시세가 바뀌어도 달라지지 않아요.</>,
    action: '체결 내역을 눌러 매수·매도 금액과 손익을 확인하세요.',
  },
  DONE: {
    title: '튜토리얼 완료',
    text: <>처음에는 낯설 수 있지만 플레이하다 보면 익숙해질 거예요! 더 궁금한 내용은 <strong>전체 도움말</strong>에서 찾아보세요!</>,
  },
};

const steps = Object.keys(lessons);
const selectorFor = step => lessons[step].target ?? ('[data-tutorial-target="' + step + '"]');

export function useTutorialTarget(tutorial, desktopShown) {
  const { step, paused, eventReady } = tutorial ?? {};
  useEffect(() => {
    if (!step || paused || !desktopShown) return;
    const target = document.querySelector(selectorFor(step));
    if (!target) return;
    target.classList.add('tutorial-target');
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    return () => {
      cancelAnimationFrame(frame);
      target.classList.remove('tutorial-target');
    };
  }, [step, paused, eventReady, desktopShown]);
}

export function TutorialPrompt({ tutorial, connected, stockName, realizedWon, onContinue, onFinish }) {
  const lesson = lessons[tutorial.step];
  const done = tutorial.step === 'DONE';
  return <TutorialOverlay title={lesson.title} selector={done ? undefined : selectorFor(tutorial.step)}>
    <div className="tutorial-coach-body space-y-3 px-4 pb-3">
      <p className="text-xs font-semibold text-ui-secondary">
        {steps.indexOf(tutorial.step) + 1} / {steps.length} · 게임 시간 정지
      </p>
      <p className="text-sm leading-relaxed">{lesson.text}</p>
      {tutorial.step === 'SELECT_STOCK' && <p className="text-sm">연습 종목 <b>{stockName}</b></p>}
      {done && <p className="text-sm">이번 거래의 확정 손익 <b>{signed(realizedWon, won)}</b></p>}
      {lesson.action && <p className="rounded-lg bg-ui-subtle p-3 text-base leading-snug font-bold">{lesson.action}</p>}
      {!connected && <p role="status" className="text-sm text-ui-secondary">서버에 다시 연결하는 중이에요.</p>}
    </div>
    <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-ui-border px-4 py-3">
      <button type="button" className="control min-h-11" disabled={!connected} onClick={() => onFinish(done)}>
        {done ? '전체 도움말' : '연습 종료'}
      </button>
      <button type="button" className="primary-action min-h-11 rounded-lg px-4 text-sm font-bold" disabled={!connected}
        onClick={done ? () => onFinish() : onContinue}>{done ? '시작 화면으로' : '확인'}</button>
    </div>
  </TutorialOverlay>;
}

export function TutorialHint({ tutorial, inbox, officeReady, connected, onAction }) {
  const lesson = lessons[tutorial.step];
  const reading = tutorial.step === 'RUMOR' || tutorial.step === 'NEWS';
  const unavailable = tutorial.step === 'LOOK' && officeReady === false;
  return <section className="panel flex flex-wrap items-center gap-2 px-3 py-2 text-sm" aria-label="튜토리얼 진행 안내">
    <p className="min-w-0 flex-1">
      {unavailable ? '이 브라우저에서 3D 사무실을 열 수 없어요.' : lesson.action}
    </p>
    {reading && tutorial.eventReady && <button type="button" className="primary-action hidden min-h-11 shrink-0 rounded-lg px-4 text-sm font-bold disabled:opacity-50 desktop-notifications:inline-flex desktop-notifications:items-center"
      disabled={!connected || !inbox} onClick={onAction}>내용 확인 완료</button>}
    {unavailable && <button type="button" className="primary-action min-h-11 shrink-0 rounded-lg px-4 text-sm font-bold disabled:opacity-50"
      disabled={!connected} onClick={onAction}>다음 단계</button>}
  </section>;
}
