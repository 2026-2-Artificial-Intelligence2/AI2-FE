import React, { useEffect, useRef, useState } from 'react';
import { clock, number, won } from '../../shared/format.js';
import { KeyHint } from '../../shared/ui/shortcuts.jsx';
import { LoanControls } from './loan-controls.jsx';
import { Icon, faEnvelope, faFileSignature, faReceipt, faTable, faUserTie } from '../../shared/ui/icon.jsx';

const kinds = {
  sheet: { name: '매출 집계', icon: faTable },
  approval: { name: '전자결재', icon: faFileSignature },
  mail: { name: '메일 분류', icon: faEnvelope },
  receipt: { name: '영수증 정산', icon: faReceipt },
  invoice: { name: '특명 · 세금계산서 대조', icon: faUserTie },
  inventory: { name: '특명 · 재고 맞추기', icon: faUserTie },
  travel: { name: '특명 · 해외 출장 정산', icon: faUserTie },
};
const amountKinds = new Set(['sheet', 'receipt', 'inventory', 'travel']);

function useAutoFocus(active) {
  const input = useRef(null);
  useEffect(() => {
    if (active && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      input.current?.focus({ preventScroll: true });
    }
  }, [active]);
  return input;
}

function Rule({ children }) {
  return <p className="border-b border-violet-100 bg-violet-50 px-4 py-3 text-sm text-violet-950 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-100">
    <b className="mr-2">특명 규정</b>{children}
  </p>;
}

function AmountInput({ label, inputRef, answer, onAnswer, disabled }) {
  return <label className="flex flex-wrap items-center justify-end gap-3 border-t border-ui-border px-4 py-3 text-sm font-semibold">
    {label}
    <input className="field w-full max-w-48 border-violet-300 dark:border-violet-700 text-right font-semibold"
      id="answer" ref={inputRef} inputMode="numeric" autoComplete="off" value={answer} disabled={disabled}
      onChange={event => onAnswer(event.target.value)} placeholder="숫자만" />
  </label>;
}

function InvoiceTable({ title, rows }) {
  return <table className="w-full border-collapse text-sm tabular-nums">
    <caption className="px-3 py-2 text-left text-xs font-bold text-ui-secondary">{title}</caption>
    <thead><tr className="border-y border-ui-border bg-ui-muted text-xs text-ui-caption">
      <th className="px-3 py-1.5 text-left">품목</th><th className="px-3 py-1.5 text-right">수량</th><th className="px-3 py-1.5 text-right">단가</th>
    </tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index} className="border-b border-ui-border">
      <td className="px-3 py-1.5">{row.name}</td><td className="px-3 py-1.5 text-right">{number(row.quantity)}</td>
      <td className="px-3 py-1.5 text-right">{won(row.priceWon)}</td>
    </tr>)}</tbody>
  </table>;
}

function Invoice({ data, ...controls }) {
  return <>
    <div className="overflow-hidden rounded-lg border border-violet-200 dark:border-violet-800">
      <Rule>{data.rule}</Rule>
      <div className="grid gap-2 p-2 md:grid-cols-2">
        <InvoiceTable title={'발주서 · ' + data.vendor} rows={data.order} />
        <InvoiceTable title={'세금계산서 · ' + data.vendor} rows={data.invoice} />
      </div>
    </div>
    <Choices {...controls} legend="다른 품목" options={data.choices.map(name => ({ value: name, label: name }))} />
  </>;
}

function Inventory({ data, answer, onAnswer, disabled, active }) {
  const input = useAutoFocus(active);
  return <div className="overflow-hidden rounded-lg border border-violet-200 dark:border-violet-800">
    <Rule>{data.rule}</Rule>
    <table className="w-full border-collapse text-sm tabular-nums">
      <tbody>
        <tr className="border-b border-ui-border bg-ui-subtle font-semibold"><td className="px-4 py-2">12월 1일 기초 재고 · {data.item}</td>
          <td className="px-4 py-2 text-right">{number(data.opening)}개</td></tr>
        {data.lines.map((line, index) => <tr key={index} className="border-b border-ui-border">
          <td className="px-4 py-2">{line.day} · {line.kind}</td><td className="px-4 py-2 text-right">{number(line.amount)}개</td>
        </tr>)}
      </tbody>
    </table>
    <AmountInput label="12월 7일 마감 재고 (개)" inputRef={input} answer={answer} onAnswer={onAnswer} disabled={disabled} />
  </div>;
}

function Travel({ data, answer, onAnswer, disabled, active }) {
  const input = useAutoFocus(active);
  return <div className="overflow-hidden rounded-lg border border-violet-200 dark:border-violet-800">
    <Rule>{data.rule} <b className="ml-1">환율 {data.rate}</b></Rule>
    <ul className="grid gap-2 p-4 sm:grid-cols-2">
      {data.items.map((item, index) => <li key={index}
        className="flex items-baseline justify-between gap-3 rounded-md border border-dashed border-ui-border bg-ui-subtle px-3 py-2 text-sm">
        <span>{item.name}</span>
        <b className="tabular-nums">{item.currency === 'USD' ? '$' + number(item.amount) : number(item.amount) + '엔'}</b>
      </li>)}
    </ul>
    <AmountInput label="정산 합계 (원)" inputRef={input} answer={answer} onAnswer={onAnswer} disabled={disabled} />
  </div>;
}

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
    {kind === 'invoice' && <Invoice data={data} {...controls} />}
    {kind === 'inventory' && <Inventory data={data} {...controls} active={active && !disabled} />}
    {kind === 'travel' && <Travel data={data} {...controls} active={active && !disabled} />}
    {!supported && <p className="text-sm text-ui-secondary">이 업무 유형을 표시할 수 없습니다.</p>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ui-border pt-4">
      <p className="min-h-5 text-sm text-rose-700 dark:text-rose-300" role="status">{error}</p>
      <button type="button" onClick={skip} disabled={disabled}
        aria-label={task.mission
          ? (skipArmed ? '포기 확인: 한 번 더 누르면 감봉 1만 원, 업무 게이지 +25' : '특명 포기')
          : (skipArmed ? '건너뛰기 확인: 한 번 더 누르면 수당 없이 넘어가고 업무 게이지가 15 올라요' : '건너뛰기')}
        title={task.mission ? '특명 업무를 포기해요. 감봉 1만 원, 업무 게이지 +25.'
          : '수당 없이 다음 업무로 넘어가요. 연속 정답이 끊기고 업무 게이지가 15 올라요(긴급 업무면 놓친 것으로 쳐요).'}
        className={'ml-auto rounded-lg border px-3 py-2 text-sm font-semibold ' + (skipArmed
          ? 'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950 dark:text-rose-200'
          : 'border-ui-border text-ui-secondary hover:bg-ui-subtle')}>
        {task.mission
          ? (skipArmed ? '한 번 더 누르면 포기 (감봉 1만 원·게이지 +25)' : '포기하기')
          : (skipArmed ? '한 번 더 누르면 건너뛰어요 (게이지 +15)' : '건너뛰기')}
      </button>
      <button type="submit" className="primary-action rounded-lg px-4 py-2 text-sm font-bold"
        disabled={disabled || !valid || !supported}>
        {pending ? '확인 중…' : kind === 'mail' ? '폴더로 이동' : '업무 제출'}
        {amountKinds.has(kind) && !pending && <KeyHint>Enter</KeyHint>}
      </button>
    </div>
  </form>;
}

// 성과급 단계: 한 번에 다 보여 주지 않고, 지금 채운 단계(받을 금액)와 다음 단계 하나만 보여 준다.
function GoalLadder({ goals, completed, wrongPercent, skipped }) {
  const reached = [];
  for (const goal of goals) {
    if (!goal.met) break;
    reached.push(goal);
  }
  const next = goals[reached.length];
  const earned = reached.reduce((sum, goal) => sum + goal.bonusWon, 0);
  return <section className="mt-4" aria-labelledby="goal-title">
    <h3 id="goal-title" className="text-sm font-bold">성과급</h3>
    {reached.length > 0 && <p className="mt-1 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100">
      ✓ {reached.map(goal => goal.name).join(' · ')} 달성 · 퇴근 때 {won(earned)}
    </p>}
    {next ? <div className="mt-1.5 rounded-md border border-ui-border px-2.5 py-1.5 text-xs">
      <span className="flex items-baseline justify-between gap-2 font-semibold">
        <span>{reached.length > 0 ? '다음: ' : ''}{next.name} · {number(Math.min(completed, next.tasks))}/{next.tasks}건</span>
        <span className="tabular-nums">+{won(next.bonusWon)}</span>
      </span>
      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ui-track" aria-hidden="true">
        <span className="block h-full rounded-full bg-indigo-500" style={{ width: Math.min(100, completed * 100 / next.tasks) + '%' }} />
      </span>
      {(next.maxWrongPercent >= 0 || next.flawless) && <span className="mt-1 block text-ui-secondary">
        {next.maxWrongPercent >= 0 && '틀린 업무 ' + next.maxWrongPercent + '% 이하(지금 ' + wrongPercent + '%)'}
        {next.flawless && ' · 건너뛰기·긴급 놓침·특명 실패 없음' + (skipped > 0 ? '(건너뜀 ' + skipped + ')' : '')}
      </span>}
    </div> : <p className="mt-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">모든 단계를 채웠어요!</p>}
  </section>;
}

export function Work({ game, visible, active, send, gauges }) {
  const { desk, market, connected, workError, workCompletion } = game;
  const { balance, task, rewardWon, baseRewardWon, streak = 0, wrongAnswers = 0, goals = [], wrongTasks = 0, skipped = 0,
    tips = [] } = desk;
  const kind = kinds[task.kind ?? 'sheet'];
  const urgent = desk.urgentUntilSecond >= 0;
  const wrongPercent = balance.completedTasks ? Math.round(wrongTasks * 100 / balance.completedTasks) : 0;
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
      {visible && <div className="game-header-controls">
        <div className="game-header-loans"><LoanControls game={game} active={active} send={send} /></div>
        {gauges}
      </div>}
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
        </dl>
        {goals.length > 0 && <GoalLadder goals={goals} completed={balance.completedTasks}
          wrongPercent={wrongPercent} skipped={skipped} />}
        {tips.length > 0 && <section className="mt-4" aria-labelledby="tip-title">
          <h3 id="tip-title" className="text-sm font-bold">받은 기밀 정보</h3>
          <ul className="mt-2 space-y-1.5 text-xs">{tips.map((tip, index) => <li key={index}
            className="rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-violet-950 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-100">{tip}</li>)}</ul>
        </section>}
      </aside>
      <div className="min-w-0 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {kind && <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-indigo-50 dark:bg-[var(--dark-selection)] text-base text-indigo-800 dark:text-indigo-200"><Icon icon={kind.icon} /></span>}
            <div><p className="text-xs text-ui-secondary">업무 {task.number} · {kind?.name ?? '업무'}
              {task.hard && !task.mission && <span className="ml-1.5 rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-900 dark:bg-violet-950 dark:text-violet-200">어려운 업무</span>}</p>
              <h3 className="mt-0.5 font-bold">{task.title ?? '매출 합계 입력'}</h3></div>
          </div>
          <p className="rounded-md bg-indigo-50 dark:bg-[var(--dark-selection)] px-2.5 py-1 text-xs font-semibold text-indigo-900 dark:text-indigo-200"
            title={task.mission ? '특명 업무 성공 수당(기밀 정보도 받아요)'
              : '기본 ' + won(baseRewardWon ?? rewardWon) + (wrongAnswers ? ' · 틀려서 절반' : '') + (urgent ? ' · 긴급 2배' : '')}>
            {task.mission ? '성공 수당 ' : '완료 수당 '}{won(rewardWon)}{wrongAnswers > 0 && <span className="ml-1 text-rose-700 dark:text-rose-300">(틀려서 절반)</span>}
          </p>
        </div>
        {lunch && <p role="status" className="rounded-lg bg-amber-50 dark:bg-amber-950 px-3 py-2 text-sm text-amber-950 dark:text-amber-100">
          점심시간 · {clock(market.lunchEndsInSeconds)} 뒤 업무를 제출할 수 있어요.
        </p>}
        <WorkForm key={task.number + (task.mission ? '-mission' : '')} task={task} lunch={lunch} connected={connected} active={active} workError={workError} send={send} />
      </div>
    </div>
  </section>;
}
