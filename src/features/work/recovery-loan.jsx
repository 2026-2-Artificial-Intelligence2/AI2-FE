import React, { useEffect, useState } from 'react';
import { won } from '../../shared/format.js';
import { Dialog } from '../../shared/ui/dialog.jsx';

export function RecoveryLoan({ game, active, send }) {
  const [amount, setAmount] = useState(null);
  const [request, setRequest] = useState(null);
  const available = game.market?.recoveryLoanAvailableWon ?? 0;
  const repayment = game.desk?.balance.loanRepayWon ?? 0;
  const error = game.actionErrors.LOAN;
  const pending = request && !error && game.connected;
  const amountWon = Number(amount);
  const valid = /^[1-9]\d*$/.test(amount ?? '') && amountWon <= available;

  useEffect(() => {
    if (active && game.connected) return;
    setAmount(null);
    setRequest(null);
  }, [active, game.connected]);

  if (repayment > 0) return <p className="text-xs font-medium text-ui-secondary">
    재기 대출 · 퇴근 때 {won(repayment)} 상환
  </p>;

  function submit(event) {
    event.preventDefault();
    if (active && game.connected && valid && !pending && send('LOAN ' + amount)) setRequest(true);
  }

  function dismiss() {
    setAmount(null);
    setRequest(null);
  }

  return <>
    {available > 0 && <button type="button" className="control min-h-11 px-3 text-sm font-bold"
      disabled={!active || !game.connected} aria-haspopup="dialog" onClick={() => setAmount(String(available))}>재기 대출</button>}
    {active && amount !== null && <Dialog id="recovery-loan-dialog" title="재기 대출" pending={pending} onDismiss={dismiss}>
      <form className="space-y-4 p-5" onSubmit={submit}>
        <p className="text-sm leading-relaxed text-ui-secondary">
          한 판에 한 번 받을 수 있어요. 퇴근 때 이자 없이 원금만 갚아요. 대출을 받으면 퇴근 전까지
          일반 종목만 현금으로 살 수 있고, 걸어 둔 레버리지·인버스 매수 주문은 취소돼요.
        </p>
        <p className="text-sm">현재 대출 가능액 <strong>{won(available)}</strong></p>
        <label className="block text-sm font-semibold">신청 금액 (원)
          <input className="field mt-1 w-full px-3" type="number" min="1" max={available} step="1"
            required value={amount} disabled={Boolean(pending)} onChange={event => setAmount(event.target.value)} />
        </label>
        {valid && <p className="text-sm">퇴근 때 상환할 금액 <strong>{won(amountWon)}</strong></p>}
        {request && error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error.message}</p>}
        <button type="submit" className="primary-action min-h-11 w-full rounded-lg px-4 text-sm font-bold disabled:opacity-50"
          disabled={!valid || !game.connected || Boolean(pending)}>{pending ? '신청 중…' : '신청하기'}</button>
      </form>
    </Dialog>}
  </>;
}
