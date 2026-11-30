import React, { useEffect, useState } from 'react';
import { won } from '../../shared/format.js';
import { Dialog } from '../../shared/ui/dialog.jsx';

export function LoanControls({ game, active, send }) {
  const [mode, setMode] = useState(null);
  const [amount, setAmount] = useState('');
  const [requested, setRequested] = useState(false);
  const balance = game.desk?.balance;
  const terms = game.market?.cashLoan;
  const recoveryDue = balance?.loanRepayWon ?? 0;
  const cashDue = balance?.cashLoanRepayWon ?? 0;
  const eligibleForCashLoan = balance && terms?.limitWon > 0
    && !balance.cashLoanPrincipalWon && !recoveryDue && !balance.marginDebtWon;
  const recoveryAvailable = cashDue ? 0 : game.market?.recoveryLoanAvailableWon ?? 0;
  const cash = mode === 'CASH_LOAN';
  const repay = mode === 'REPAY_CASH_LOAN';
  const limit = cash ? terms?.limitWon ?? 0 : recoveryAvailable;
  const amountWon = Number(amount);
  const due = repay ? cashDue : amountWon + (cash ? Math.ceil(amountWon * terms.feePercent / 100) : 0);
  const error = game.actionErrors[mode];
  const pending = requested && !error && game.connected;
  const valid = repay ? cashDue > 0 && balance.cashWon >= cashDue
    : /^[1-9]\d*$/.test(amount) && amountWon <= limit && (!cash || eligibleForCashLoan);
  const completed = requested && (repay ? !cashDue : cash ? cashDue > 0 : recoveryDue > 0);

  function open(nextMode, initialAmount = '') {
    setMode(nextMode);
    setAmount(String(initialAmount));
    setRequested(false);
  }

  useEffect(() => {
    if (active && game.connected && !completed) return;
    setMode(null);
    setRequested(false);
  }, [active, game.connected, completed]);

  function submit(event) {
    event.preventDefault();
    if (active && game.connected && valid && !pending && send(repay ? mode : mode + ' ' + amount))
      setRequested(true);
  }

  const buttonClass = 'control min-h-11 px-3 text-sm font-bold';
  return <>
    {recoveryDue > 0 && <p className="text-xs font-medium text-ui-secondary">
      재기 대출 · 퇴근 때 {won(recoveryDue)} 상환
    </p>}
    {cashDue > 0 && <button type="button" className={buttonClass} disabled={!active || !game.connected}
      aria-haspopup="dialog" onClick={() => open('REPAY_CASH_LOAN')}>일반 대출 상환 · {won(cashDue)}</button>}
    {eligibleForCashLoan && <button type="button" className={buttonClass} disabled={!active || !game.connected}
      aria-haspopup="dialog" onClick={() => open('CASH_LOAN', terms.limitWon)}>일반 대출</button>}
    {recoveryAvailable > 0 && <button type="button" className={buttonClass} disabled={!active || !game.connected}
      aria-haspopup="dialog" onClick={() => open('LOAN', recoveryAvailable)}>재기 대출</button>}
    {active && mode && !completed && <Dialog id="loan-dialog" title={repay ? '일반 대출 상환' : cash ? '일반 대출' : '재기 대출'}
      pending={pending} onDismiss={() => open(null)}>
      <form className="space-y-4 p-5" onSubmit={submit}>
        <p className="text-sm leading-relaxed text-ui-secondary">
          {repay ? '보유 현금으로 전액을 갚으면 신용 매수를 다시 이용할 수 있어요.' : cash
            ? `한 판에 한 번 받을 수 있어요. 대출 금액의 ${terms.feePercent}%가 한 번 붙으며, 퇴근 전 언제든 전액 상환할 수 있어요. 상환 전에는 신용 매수와 재기 대출을 이용할 수 없어요.`
            : '한 판에 한 번 받을 수 있어요. 퇴근 때 이자 없이 원금만 갚아요. 대출을 받으면 이번 판에는 현금으로만 매수할 수 있어요. 레버리지·인버스 상품도 현금으로 살 수 있어요.'}
        </p>
        {repay ? <>
          <p className="text-sm">상환할 금액 <strong>{won(due)}</strong></p>
          {!valid && <p className="text-sm text-ui-secondary">상환에 필요한 현금이 부족해요. 보유 현금 {won(balance?.cashWon ?? 0)}</p>}
        </> : <>
          <p className="text-sm">현재 대출 가능액 <strong>{won(limit)}</strong></p>
          <label className="block text-sm font-semibold">신청 금액 (원)
            <input className="field mt-1 w-full px-3" type="number" min="1" max={limit} step="1" required
              value={amount} disabled={pending} onChange={event => setAmount(event.target.value)} />
          </label>
          {valid && <p className="text-sm">상환할 금액 <strong>{won(due)}</strong></p>}
        </>}
        {requested && error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error.message}</p>}
        <button type="submit" className="primary-action min-h-11 w-full rounded-lg px-4 text-sm font-bold disabled:opacity-50"
          disabled={!valid || !game.connected || pending}>{pending ? '처리 중…' : repay ? '전액 상환' : '신청하기'}</button>
      </form>
    </Dialog>}
  </>;
}
