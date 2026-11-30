import React from 'react';
import { Dialog } from '../shared/ui/dialog.jsx';

function AnnouncementLine({ spans }) {
  return spans.map(({ text, bold }, index) => bold
    ? <strong key={index} className="font-bold text-ui-text">{text}</strong>
    : <React.Fragment key={index}>{text}</React.Fragment>);
}

function AnnouncementBody({ body, blocks }) {
  return <div className="space-y-2.5 border-t border-ui-border px-4 py-3 text-sm leading-relaxed text-ui-secondary [overflow-wrap:anywhere]">
    {!blocks ? <p className="whitespace-pre-wrap">{body}</p> : blocks.map(({ kind, rows }, index) => {
      if (kind === 'heading') return <h3 key={index} className="font-bold text-ui-text">
        <AnnouncementLine spans={rows[0]} />
      </h3>;
      if (kind === 'list') return <ul key={index} className="list-disc space-y-1 pl-5">
        {rows.map((row, rowIndex) => <li key={rowIndex}><AnnouncementLine spans={row} /></li>)}
      </ul>;
      return <p key={index} className="whitespace-pre-wrap">
        {rows.map((row, rowIndex) => <React.Fragment key={rowIndex}>
          {rowIndex > 0 && '\n'}<AnnouncementLine spans={row} />
        </React.Fragment>)}
      </p>;
    })}
  </div>;
}

export function AnnouncementsDialog({ items, connected, loading, error, onRetry, onDismiss }) {
  return <Dialog id="announcements" title="공지" onDismiss={onDismiss}>
    {!connected || error ? <div className="space-y-3 p-4 text-sm">
      <p role="status">{!connected ? '서버에 연결되면 공지를 불러올 수 있어요.' : error}</p>
      {connected && <button type="button" className="control" onClick={onRetry}>다시 시도</button>}
    </div> : loading || !items?.length ? <p role="status" className="p-4 text-sm text-ui-secondary">
      {loading || !items ? '공지를 불러오는 중…' : '게시된 공지가 없습니다.'}
    </p> : <ul className="space-y-2 p-4">
      {items.map(({ id, releasedOn, category, title, body, blocks }) => <li key={id}>
        <details className="rounded-lg border border-ui-border bg-ui-subtle">
          <summary className="cursor-pointer break-keep rounded-lg px-3 py-3 text-sm font-semibold [overflow-wrap:anywhere]">
            <span className="ml-1 mr-2 text-ui-secondary">{category}</span>{title}
            <time dateTime={releasedOn} className="mt-1 block pl-4 text-xs font-normal tabular-nums text-ui-secondary">
              {releasedOn.replaceAll('-', '.')}
            </time>
          </summary>
          <AnnouncementBody body={body} blocks={blocks} />
        </details>
      </li>)}
    </ul>}
  </Dialog>;
}
