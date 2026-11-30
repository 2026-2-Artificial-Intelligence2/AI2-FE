import React from 'react';
import { Dialog } from '../shared/ui/dialog.jsx';

// 최신 공지를 위에 추가한다.
const announcements = [
  {
    id: 'trading-rules',
    releasedOn: '2026-12-01',
    category: '업데이트',
    title: '거래 규칙 변경',
    changes: [
      '비상 대출을 종료했습니다.',
      '신용 매수는 2배와 3배를 선택할 수 있습니다.',
      '급락 구간의 시세 변동을 조정했습니다.',
    ],
  },
];

export function AnnouncementsDialog({ onDismiss }) {
  return <Dialog id="announcements" title="공지" onDismiss={onDismiss}>
    <ul className="space-y-2 p-4">
      {announcements.map(({ id, releasedOn, category, title, changes }) => <li key={id}>
        <details className="rounded-lg border border-ui-border bg-ui-subtle">
          <summary className="cursor-pointer break-keep rounded-lg px-3 py-3 text-sm font-semibold">
            <span className="ml-1 mr-2 text-ui-secondary">{category}</span>{title}
            <time dateTime={releasedOn} className="mt-1 block pl-4 text-xs font-normal tabular-nums text-ui-secondary">
              {releasedOn.replaceAll('-', '.')}
            </time>
          </summary>
          <ul className="list-disc space-y-1.5 border-t border-ui-border px-4 py-3 pl-8 text-sm leading-relaxed text-ui-secondary">
            {changes.map(change => <li key={change}>{change}</li>)}
          </ul>
        </details>
      </li>)}
    </ul>
  </Dialog>;
}
