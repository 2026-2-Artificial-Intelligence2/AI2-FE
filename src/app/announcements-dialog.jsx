import React, { useEffect } from 'react';
import { Dialog } from '../shared/ui/dialog.jsx';

export function AnnouncementsDialog({ items, connected, error, send, onDismiss }) {
  useEffect(() => {
    if (connected) send('ANNOUNCEMENTS');
  }, [connected, send]);

  return <Dialog id="announcements" title="공지" onDismiss={onDismiss}>
    {!connected || error ? <div className="space-y-3 p-4 text-sm">
      <p role="status">{!connected ? '서버에 연결되면 공지를 불러올 수 있어요.' : error}</p>
      {connected && <button type="button" className="control" onClick={() => send('ANNOUNCEMENTS')}>다시 시도</button>}
    </div> : !items?.length ? <p role="status" className="p-4 text-sm text-ui-secondary">
      {items ? '게시된 공지가 없습니다.' : '공지를 불러오는 중…'}
    </p> : <ul className="space-y-2 p-4">
      {items.map(({ id, releasedOn, category, title, body }) => <li key={id}>
        <details className="rounded-lg border border-ui-border bg-ui-subtle">
          <summary className="cursor-pointer break-keep rounded-lg px-3 py-3 text-sm font-semibold [overflow-wrap:anywhere]">
            <span className="ml-1 mr-2 text-ui-secondary">{category}</span>{title}
            <time dateTime={releasedOn} className="mt-1 block pl-4 text-xs font-normal tabular-nums text-ui-secondary">
              {releasedOn.replaceAll('-', '.')}
            </time>
          </summary>
          <p className="whitespace-pre-wrap border-t border-ui-border px-4 py-3 text-sm leading-relaxed text-ui-secondary [overflow-wrap:anywhere]">
            {body}
          </p>
        </details>
      </li>)}
    </ul>}
  </Dialog>;
}
