import React, { useEffect, useRef, useState } from 'react';
import { clock, newsLabel } from '../shared/format.js';
import { KeyHint } from '../shared/ui/shortcuts.jsx';
import { Icon, faEnvelope, faNewspaper } from '../shared/ui/icon.jsx';

function Bubble({ label, hint, icon, count, expanded, onClick }) {
  return <button type="button" aria-label={label} aria-keyshortcuts={hint} aria-expanded={expanded}
    className="relative grid size-12 shrink-0 place-items-center rounded-full bg-slate-900 text-lg text-white shadow-lg hover:bg-blue-800 dark:bg-ui-muted dark:text-ui-text dark:ring-1 dark:ring-ui-input dark:hover:bg-[var(--dark-selection-hover)]"
    onClick={onClick}>
    <Icon icon={icon} />
    {count > 0 && <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-rose-700 px-1 text-xs text-white dark:bg-ui-muted dark:text-ui-text dark:ring-1 dark:ring-ui-input">{count}</span>}
  </button>;
}

export function Notifications({ game, inbox, toggleInbox, messengerOpen, openMessenger, lastChat, lastNews, dismissNews, nearby, onConfirmNews }) {
  const [preview, setPreview] = useState(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const controls = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setControlsVisible(entry.boundingClientRect.top >= (entry.rootBounds?.top ?? 8));
    }, { rootMargin: '-8px 0px 0px', threshold: [0, 1] });
    observer.observe(controls.current);
    return () => observer.disconnect();
  }, []);
  const solo = Boolean(game.room?.solo);
  const chat = game.chats.findLast(item => item.id > Math.max(lastChat, game.chatHistoryEnd ?? 0) &&
    item.from !== game.room?.youLabel);
  const messages = game.chats.filter(item => item.id > Math.max(lastChat, game.chatHistoryEnd ?? 0) &&
    item.from !== game.room?.youLabel).length;
  useEffect(() => {
    if (!chat || messengerOpen) {
      setPreview(null);
      return;
    }
    setPreview(chat);
    const timer = setTimeout(() => setPreview(null), 8000);
    return () => clearTimeout(timer);
  }, [chat, messengerOpen]);
  const news = game.popup;
  const count = Math.max(0, (game.history.at(-1)?.number ?? 0) - lastNews);

  return <aside className="contents desktop-notifications:flex desktop-notifications:fixed desktop-notifications:right-6 desktop-notifications:bottom-6 desktop-notifications:z-20 desktop-notifications:max-w-[calc(100vw-2rem)] desktop-notifications:flex-col desktop-notifications:gap-3"
    aria-label={solo ? "컴퓨터 알림" : "컴퓨터 알림과 메신저"}>
    {nearby}
    <div className="news-sticky-row pointer-events-none sticky top-[max(0.5rem,env(safe-area-inset-top))] z-30 h-0 desktop-notifications:contents"
      data-controls-visible={controlsVisible} data-solo={solo}>
      <div className="absolute inset-x-0 top-0 mx-auto flex max-w-md flex-col items-center desktop-notifications:contents">
        {inbox && <section id="news-history"
          className={'panel pointer-events-auto flex max-h-[min(33rem,50dvh)] w-full desktop-notifications:absolute desktop-notifications:right-0 desktop-notifications:max-h-[min(33rem,calc(100dvh-10rem))] desktop-notifications:w-[min(30rem,calc(100vw-2rem))] flex-col overflow-hidden shadow-xl ' +
            (solo ? 'desktop-notifications:bottom-16' : 'desktop-notifications:bottom-32')}
          aria-labelledby="news-history-title">
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-ui-border bg-ui-muted px-4 py-2.5">
            <h2 id="news-history-title" className="font-bold">뉴스 알림함</h2>
            <button type="button" className="control grid size-11 shrink-0 place-items-center p-0 text-xl leading-none desktop-notifications:size-8 desktop-notifications:text-base" aria-label="뉴스 알림함 닫기"
              onClick={toggleInbox}>×</button>
          </header>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-3">
            {game.actionErrors.NEWS && <p role="alert" className="mb-3 text-sm text-rose-700 dark:text-rose-300">{game.actionErrors.NEWS.message}</p>}
            {game.history.length ? <ul className="space-y-2.5">
              {[...game.history].reverse().map(item => <li key={item.number}
                className="rounded-lg border border-ui-border bg-ui-subtle p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-ui-secondary">
                  <span>{newsLabel(item.kind)}</span>
                  {Number.isFinite(item.second) && <span aria-label={'근무 경과 ' + clock(item.second)} className="tabular-nums">{clock(item.second)}</span>}
                </div>
                <h3 className="mt-1 text-base leading-snug font-bold [overflow-wrap:anywhere]">{item.headline}</h3>
                {item.body && <p className="mt-2 text-[0.9375rem] leading-relaxed text-ui-text whitespace-pre-wrap [overflow-wrap:anywhere]">{item.body}</p>}
              </li>)}
            </ul> : <p className="px-1 py-2 text-sm text-ui-secondary">아직 발표된 뉴스가 없습니다.</p>}
          </div>
          {onConfirmNews && <div className="shrink-0 border-t border-ui-border p-2 desktop-notifications:hidden">
            <button type="button" className="primary-action min-h-11 w-full rounded-lg px-4 text-sm font-bold disabled:opacity-50"
              disabled={!game.connected} onClick={onConfirmNews}>내용 확인 완료</button>
          </div>}
        </section>}
        {news && !inbox && <div id="news" role="status"
          className={'notification-preview notification-preview--news pointer-events-auto relative w-full min-w-0 pr-14 desktop-notifications:absolute desktop-notifications:right-14 desktop-notifications:w-[min(22rem,calc(100vw-5rem))] desktop-notifications:pr-10 ' +
            (solo ? 'desktop-notifications:bottom-0' : 'desktop-notifications:bottom-15')}>
          <button type="button" className="line-clamp-2 min-h-11 w-full text-left text-sm font-bold [overflow-wrap:anywhere] desktop-notifications:hidden"
            aria-label={'뉴스 알림함에서 읽기: ' + news.headline} onClick={toggleInbox}>{newsLabel(news.kind)} · {news.headline}</button>
          <b className="hidden text-sm desktop-notifications:block">{newsLabel(news.kind)} · {news.headline}</b>
          {news.body && <p className="mt-1 line-clamp-2 text-sm text-ui-secondary [overflow-wrap:anywhere] desktop-notifications:line-clamp-none desktop-notifications:max-h-28 desktop-notifications:overflow-y-auto">{news.body}</p>}
          <button type="button" aria-label="뉴스 팝업 닫기" className="absolute top-1 right-1 grid size-11 place-items-center rounded-md text-xl leading-none text-ui-secondary hover:bg-ui-subtle desktop-notifications:size-8 desktop-notifications:text-base"
            onClick={dismissNews}>×</button>
        </div>}
      </div>
    </div>
    <div ref={controls} className="mb-4 flex flex-wrap items-end justify-end gap-2 desktop-notifications:contents">
      <Bubble label="뉴스 알림함" hint="N" icon={faNewspaper} count={inbox ? 0 : count} expanded={inbox} onClick={toggleInbox} />
      {!solo && <div className="flex min-w-0 items-end justify-end gap-2 has-[.notification-preview--chat]:w-full desktop-notifications:has-[.notification-preview--chat]:w-auto">
        {preview && !messengerOpen && <button type="button" onClick={() => openMessenger(preview.to ? preview.from : 'ALL')}
          className="notification-preview notification-preview--chat min-w-0 flex-1 desktop-notifications:w-[min(22rem,calc(100vw-5rem))] desktop-notifications:flex-none">
          <b className="block text-xs text-ui-secondary">{preview.from} · {preview.to ? '귓속말' : '단체방'} <KeyHint>M</KeyHint></b>
          <span className="mt-1 line-clamp-2 block text-sm [overflow-wrap:anywhere]">{preview.text}</span>
        </button>}
        <Bubble label="메신저" hint="M" icon={faEnvelope} count={messengerOpen ? 0 : messages} expanded={messengerOpen} onClick={openMessenger} />
      </div>}
    </div>
  </aside>;
}
