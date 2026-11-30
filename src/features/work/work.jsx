import React, { useEffect, useRef, useState } from 'react';
import { clock, number, won } from '../../shared/format.js';
import { KeyHint } from '../../shared/ui/shortcuts.jsx';
import { Icon, faBolt, faEnvelope, faFileSignature, faReceipt, faTable } from '../../shared/ui/icon.jsx';

const kinds = {
  sheet: { name: '매출 집계', icon: faTable },
  approval: { name: '전자결재', icon: faFileSignature },
  mail: { name: '메일 분류', icon: faEnvelope },
  receipt: { name: '영수증 정산', icon: faReceipt },
};
const amountKinds = new Set(['sheet', 'receipt']);

function Sheet({ data, answer, onAnswer, disabled, active }) {
  const input = useRef(null);
  useEffect(() => {
    if (active && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      input.current?.focus({ preventScroll: true });
    }
  }, [active]);

  return <div id="work-sheet" className="overflow-x-auto rounded-lg border border-ui-border">
    <table className="w-full border-collapse text-sm tabular-nums">
      <caption className="bg-indigo-50 dark:bg-[var(--dark-selection)] px-4 py-3 text-left font-semibold text-indigo-950 dark:text-indigo-100">{data.sheet}</caption>
      <thead>
        <tr className="border-b border-ui-border bg-ui-muted text-xs text-ui-caption">
          <td className="w-10" /><th className="px-4 py-1.5 text-left" scope="col">A</th>
          <th className="px-4 py-1.5 text-right" scope="col">B</th>
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-ui-border bg-ui-subtle font-semibold">
          <td className="border-r border-ui-border text-center text-xs text-ui-caption">1</td>
          <td className="px-4 py-2">항목</td><td className="px-4 py-2 text-right">금액 ({data.unit})</td>
        </tr>
        {data.rows.map((row, index) => <tr key={index} className="border-b border-ui-border">
          <td className="border-r border-ui-border bg-ui-subtle text-center text-xs text-ui-caption">{index + 2}</td>
          <td className="px-4 py-2.5 whitespace-nowrap">{row.name}</td>
          <td className="px-4 py-2.5 text-right font-medium">{number(row.amount)}</td>
        </tr>)}
        <tr className="bg-indigo-50/60 dark:bg-[var(--dark-selection)]">
          <td className="border-r border-ui-border text-center text-xs text-ui-caption">{data.rows.length + 2}</td>
          <th scope="row" className="px-4 py-2 text-left text-indigo-950 dark:text-indigo-100">합계</th>
          <td className="px-2 py-1.5 text-right">
            <input className="field w-full max-w-48 border-indigo-300 dark:border-indigo-700 text-right font-semibold" aria-label={'합계 ' + data.targetCell + ' (' + data.unit + ')'}
              id="answer" ref={input} inputMode="numeric" autoComplete="off" value={answer} disabled={disabled}
              onChange={event => onAnswer(event.target.value)} placeholder={data.targetCell} />
          </td>
        </tr>
      </tbody>
    </table>
  </div>;
}

function Choices({ legend, options, answer, onAnswer, disabled }) {
  return <fieldset disabled={disabled} className="min-w-0">
    <legend className="mb-2 text-sm font-semibold">{legend}</legend>
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map(option => <label key={option.value}
        className="flex items-center gap-2 rounded-lg border border-ui-border px-3 py-2 text-sm font-medium has-checked:border-indigo-400 has-checked:bg-indigo-50 dark:has-checked:bg-[var(--dark-selection)]">
        <input type="radio" name="work-answer" className="accent-indigo-700" value={option.value}
          checked={answer === option.value} onChange={() => onAnswer(option.value)} />
        {option.label}
      </label>)}
    </div>
  </fieldset>;
}

function Approval({ data, ...controls }) {
  return <>
    <div className="rounded-lg border border-ui-border">
      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 px-4 py-4 text-sm">
        <div><dt className="text-ui-caption">문서 번호</dt><dd className="mt-1 font-semibold">{data.docNo}</dd></div>
        <div><dt className="text-ui-caption">기안자</dt><dd className="mt-1 font-semibold">{data.drafter}</dd></div>
        <div><dt className="text-ui-caption">신청 내역</dt><dd className="mt-1 font-semibold">{data.item}</dd></div>
        <div><dt className="text-ui-caption">신청 금액</dt><dd className="mt-1 font-bold tabular-nums">
          {won(data.amountWon)}{data.people && <span className="ml-2 text-xs font-medium text-ui-secondary">{data.people}명</span>}
        </dd></div>
        {data.attachment && <div><dt className="text-ui-caption">증빙</dt><dd className={'mt-1 font-semibold ' +
          (data.attachment === '첨부 없음' ? 'text-rose-700 dark:text-rose-300' : '')}>{data.attachment}</dd></div>}
      </dl>
      <p className="border-t border-indigo-100 dark:border-indigo-800 bg-indigo-50 dark:bg-[var(--dark-selection)] px-4 py-3 text-sm text-indigo-950 dark:text-indigo-100">
        <b className="mr-2">결재 규정</b>{data.rule}
      </p>
    </div>
    <Choices {...controls} legend="처리 방법" options={[
      { value: 'APPROVE', label: '승인' }, { value: 'REJECT', label: '반려' },
    ]} />
  </>;
}

function Mail({ data, ...controls }) {
  return <>
    <article className="rounded-lg border border-ui-border">
      <header className="border-b border-ui-border bg-ui-subtle px-4 py-3">
        <h3 className="font-semibold break-words">{data.subject}</h3>
        <p className="mt-1 text-xs break-words text-ui-secondary">보낸 사람 {data.from}</p>
      </header>
      <p className="px-4 py-5 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{data.body}</p>
    </article>
    <Choices {...controls} legend="이동할 폴더" options={data.folders.map(folder => ({ value: folder, label: folder }))} />
  </>;
}

function Receipt({ data, answer, onAnswer, disabled, active }) {
  const input = useRef(null);
  useEffect(() => {
    if (active && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      input.current?.focus({ preventScroll: true });
    }
  }, [active]);
  return <div className="rounded-lg border border-ui-border">
    <p className="border-b border-indigo-100 dark:border-indigo-800 bg-indigo-50 dark:bg-[var(--dark-selection)] px-4 py-3 text-sm text-indigo-950 dark:text-indigo-100">
      <b className="mr-2">정산 규정</b>{data.rule}
    </p>
    <ul className="grid gap-2 p-4 sm:grid-cols-2">
      {data.items.map((item, index) => <li key={index}
        className="flex items-baseline justify-between gap-3 rounded-md border border-dashed border-ui-border bg-ui-subtle px-3 py-2 text-sm">
        <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
        <b className="shrink-0 tabular-nums">{won(item.amountWon)}</b>
      </li>)}
    </ul>
    <label className="flex flex-wrap items-center justify-end gap-3 border-t border-ui-border px-4 py-3 text-sm font-semibold">
      {data.drafter} 정산 금액 (원)
      <input className="field w-full max-w-48 border-indigo-300 dark:border-indigo-700 text-right font-semibold"
        id="answer" ref={input} inputMode="numeric" autoComplete="off" value={answer} disabled={disabled}
        onChange={event => onAnswer(event.target.value)} placeholder="정산 금액" />
    </label>
  </div>;
}

function WorkForm({ task, connected, lunch, active, workError, send }) {
  const [answer, setAnswer] = useState('');
  const [submission, setSubmission] = useState(null);
  // 건너뛰기는 실수로 누르지 않게 한 번 더 눌러야 한다(3초 안에).
  const [skipArmed, setSkipArmed] = useState(false);
  useEffect(() => {
    if (!skipArmed) return;
    const timer = setTimeout(() => setSkipArmed(false), 3000);
    return () => clearTimeout(timer);
  }, [skipArmed]);
  const kind = task.kind ?? 'sheet';
  const data = task.data ?? {
    sheet: '매출 합계', unit: '원', rows: [{ name: 'A1', amount: task.a1 }, { name: 'A2', amount: task.a2 }],
    targetCell: 'B4',
  };
  const error = submission && workError !== submission.error ? workError?.message : null;
  const pending = submission && workError === submission.error && connected;
  const disabled = !connected || lunch || pending;
  const value = answer.trim();
  const valid = amountKinds.has(kind) ? /^\d+(?:,\d{3})*$/.test(value) : Boolean(value);
  const supported = Object.hasOwn(kinds, kind);

  useEffect(() => {
    if (!connected) setSubmission(null);
  }, [connected]);

  function submit(event) {
    event.preventDefault();
    if (!active || disabled || !valid || !supported) return;
    if (send(['WORK', task.number, value].join(' '))) setSubmission({ error: workError });
  }

  function skip() {
    if (!active || disabled) return;
    if (!skipArmed) return setSkipArmed(true);
    setSkipArmed(false);
    if (send(['SKIP', task.number].join(' '))) setSubmission({ error: workError });
  }

  const controls = { answer, disabled, onAnswer: setAnswer };
  return <form id="answerForm" className="space-y-4" onSubmit={submit}>
    {kind === 'sheet' && <Sheet data={data} {...controls} active={active && !disabled} />}
    {kind === 'approval' && <Approval data={data} {...controls} />}
    {kind === 'mail' && <Mail data={data} {...controls} />}
    {kind === 'receipt' && <Receipt data={data} {...controls} active={active && !disabled} />}
    {!supported && <p className="text-sm text-ui-secondary">이 업무 유형을 표시할 수 없습니다.</p>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ui-border pt-4">
      <p className="min-h-5 text-sm text-rose-700 dark:text-rose-300" role="status">{error}</p>
      <button type="button" onClick={skip} disabled={disabled}
        aria-label={skipArmed ? '건너뛰기 확인: 한 번 더 누르면 수당 없이 넘어가고 업무 게이지가 15 올라요' : '건너뛰기'}
        title="수당 없이 다음 업무로 넘어가요. 연속 정답이 끊기고 업무 게이지가 15 올라요(긴급 업무면 놓친 것으로 쳐요)."
        className={'ml-auto rounded-lg border px-3 py-2 text-sm font-semibold ' + (skipArmed
          ? 'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950 dark:text-rose-200'
          : 'border-ui-border text-ui-secondary hover:bg-ui-subtle')}>
        {skipArmed ? '한 번 더 누르면 건너뛰어요 (게이지 +15)' : '건너뛰기'}
      </button>
      <button type="submit" className="primary-action rounded-lg px-4 py-2 text-sm font-bold"
        disabled={disabled || !valid || !supported}>
        {pending ? '확인 중…' : kind === 'mail' ? '폴더로 이동' : '업무 제출'}
        {amountKinds.has(kind) && !pending && <KeyHint>Enter</KeyHint>}
      </button>
    </div>
  </form>;
}

export function Work({ game, visible, active, send, gauges, loanAction }) {
  const { desk, market, connected, workError, workCompletion } = game;
  const { balance, task, rewardWon, baseRewardWon, streak = 0, wrongAnswers = 0, goalTasks = 0, goalBonusWon = 0 } = desk;
  const kind = kinds[task.kind ?? 'sheet'];
  const urgentLeft = desk.urgentUntilSecond >= 0 && market ? Math.max(0, desk.urgentUntilSecond - market.second) : null;
  const goalDone = goalTasks > 0 && balance.completedTasks >= goalTasks;
  const lunch = market?.lunchStartsInSeconds <= 0 && market.lunchEndsInSeconds > 0;

  return <section id="work" hidden={!visible} aria-labelledby="work-title" className="panel @container overflow-hidden">
    <header className="game-section-header border-b border-ui-border px-4 py-4 sm:px-6">
      <div className="min-w-0">
        <h2 id="work-title" className="text-lg font-bold">사내 업무</h2>
        <p id="work-paid-reward" role="status" className="text-sm font-medium text-indigo-800 dark:text-indigo-200">
          {workCompletion && (workCompletion.skipped
            ? '직전 업무 건너뜀 · 수당 없음, 업무 게이지 +15'
            : '직전 업무 완료 · ' + won(workCompletion.rewardWon) + ' 지급')}
        </p>
      </div>
      {visible && loanAction}
      {visible && gauges}
    </header>
    <div className="grid md:grid-cols-[13rem_minmax(0,1fr)]">
      <aside id="work-status" className="border-b border-ui-border bg-ui-subtle px-4 py-4 md:border-r md:border-b-0 sm:px-6">
        <h3 className="mb-3 text-sm font-bold">근무 현황</h3>
        <dl id="balance" className="grid grid-cols-2 gap-3 text-sm tabular-nums sm:grid-cols-3 md:grid-cols-1">
          <div><dt className="text-ui-secondary">처리한 업무</dt><dd className="mt-1 font-semibold">{balance.completedTasks}건</dd></div>
          <div><dt className="text-ui-secondary">누적 업무 수당</dt><dd className="mt-1 font-semibold text-indigo-800 dark:text-indigo-200">{won(balance.workIncomeWon)}</dd></div>
          <div><dt className="text-ui-secondary">사용 가능 현금</dt><dd className="mt-1 font-semibold">{won(balance.cashWon)}</dd></div>
          <div><dt className="text-ui-secondary">연속 정답</dt><dd className="mt-1 font-semibold">{streak}번
            <span className="block text-xs font-normal text-ui-secondary">
              {streak >= 2 ? '다음 건 보너스 +' + won(Math.min(3, streak - 1) * 1000) : '3번째부터 보너스'}{streak >= 4 && ' · 어려운 업무'}
            </span></dd></div>
          {goalTasks > 0 && <div><dt className="text-ui-secondary">오늘의 실적 목표</dt><dd className="mt-1 font-semibold">
            {number(Math.min(balance.completedTasks, goalTasks))} / {number(goalTasks)}건
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ui-track" aria-hidden="true">
              <span className={'block h-full rounded-full ' + (goalDone ? 'bg-emerald-500' : 'bg-indigo-500')}
                style={{ width: Math.min(100, balance.completedTasks * 100 / goalTasks) + '%' }} /></span>
            <span className="mt-1 block text-xs font-normal text-ui-secondary">
              {goalDone ? '달성! 퇴근 때 성과급 ' + won(goalBonusWon) : '채우면 퇴근 때 성과급 ' + won(goalBonusWon)}
            </span></dd></div>}
        </dl>
      </aside>
      <div className="min-w-0 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {kind && <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-indigo-50 dark:bg-[var(--dark-selection)] text-base text-indigo-800 dark:text-indigo-200"><Icon icon={kind.icon} /></span>}
            <div><p className="text-xs text-ui-secondary">업무 {task.number} · {kind?.name ?? '업무'}
              {task.hard && <span className="ml-1.5 rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-900 dark:bg-violet-950 dark:text-violet-200">어려운 업무</span>}</p>
              <h3 className="mt-0.5 font-bold">{task.title ?? '매출 합계 입력'}</h3></div>
          </div>
          <p className="rounded-md bg-indigo-50 dark:bg-[var(--dark-selection)] px-2.5 py-1 text-xs font-semibold text-indigo-900 dark:text-indigo-200"
            title={'기본 ' + won(baseRewardWon ?? rewardWon) + (wrongAnswers ? ' · 틀려서 절반' : '') + (urgentLeft !== null ? ' · 긴급 2배' : '')}>
            완료 수당 {won(rewardWon)}{wrongAnswers > 0 && <span className="ml-1 text-rose-700 dark:text-rose-300">(틀려서 절반)</span>}
          </p>
        </div>
        {urgentLeft !== null && <p role="status" className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100">
          <Icon icon={faBolt} /> 긴급 업무 · {urgentLeft}초 안에 끝내면 수당 2배 (놓치면 업무 게이지 +15)
        </p>}
        {lunch && <p role="status" className="rounded-lg bg-amber-50 dark:bg-amber-950 px-3 py-2 text-sm text-amber-950 dark:text-amber-100">
          점심시간 · {clock(market.lunchEndsInSeconds)} 뒤 업무를 제출할 수 있어요.
        </p>}
        <WorkForm key={task.number} task={task} lunch={lunch} connected={connected} active={active} workError={workError} send={send} />
      </div>
    </div>
  </section>;
}
