import React, { useState } from 'react';
import { clock } from '../../shared/format.js';

// 종목 토론방(구경만). 가상의 개미들이 시세·뉴스·찌라시·큰 거래에 반응해 서버가 올린 글을 보여 준다.
// 추천 수는 글이 오른 뒤 30초에 걸쳐 늘고, 댓글은 달린 시각이 지나야 보인다.
// 글 왼쪽 줄 색은 그 글이 올라온 상황: 빨강은 오를 때(급등·호재·큰 매수), 파랑은 내릴 때(급락·악재·큰 매도).
const SHOWN = 40;
const LIKE_GROW_SECONDS = 30;

const toneClass = {
  up: 'border-l-rose-500 dark:border-l-[var(--dark-up)]',
  down: 'border-l-blue-500 dark:border-l-[var(--dark-down)]',
  none: 'border-l-ui-border',
};

const ago = seconds => seconds < 5 ? '방금' : seconds < 60 ? seconds + '초 전' : Math.floor(seconds / 60) + '분 전';

function Post({ post, now }) {
  const age = Math.max(0, now - post.second);
  const likes = Math.min(post.likes, Math.ceil(post.likes * age / LIKE_GROW_SECONDS));
  const replies = post.replies.filter(reply => reply.second <= now);
  return <li className={'community-post border-l-4 py-3 pr-2 pl-3 ' + toneClass[post.tone]}>
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="min-w-0 truncate font-bold text-ui-text">{post.author}</span>
      <span className="shrink-0 text-ui-caption tabular-nums">{clock(post.second)}</span>
    </div>
    <p className="mt-1 text-[15px] leading-relaxed break-keep text-ui-text [overflow-wrap:anywhere]">{post.text}</p>
    {(likes > 0 || replies.length > 0) && <p className="mt-1 text-xs text-ui-secondary tabular-nums">
      {likes > 0 && <span>👍 {likes}</span>}{likes > 0 && replies.length > 0 && ' · '}{replies.length > 0 && <span>댓글 {replies.length}</span>}
    </p>}
    {replies.length > 0 && <ul className="mt-1.5 space-y-1 rounded-md bg-ui-subtle px-2.5 py-1.5">
      {replies.map((reply, index) => <li key={index} className="text-[13px] leading-snug break-keep text-ui-secondary">
        <span aria-hidden="true" className="text-ui-caption">↳ </span><b className="font-semibold text-ui-text">{reply.author}</b> {reply.text}
      </li>)}
    </ul>}
  </li>;
}

export function Community({ posts, now, symbol, name }) {
  const [scope, setScope] = useState('stock');
  const shown = (scope === 'stock' ? posts.filter(post => post.symbol === symbol) : posts).slice(-SHOWN).reverse();
  return <section className="community panel min-w-0 p-4" aria-labelledby="community-title">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 id="community-title" className="flex items-center gap-2 font-bold">
        <span aria-hidden="true" className="community-live size-2 rounded-full bg-rose-500" />종목 토론방
        <span className="text-xs font-normal text-ui-caption">실시간</span>
      </h3>
      <div className="segments text-sm" aria-label="토론방 글 범위">
        <button type="button" aria-pressed={scope === 'stock'} onClick={() => setScope('stock')}>{name(symbol)}</button>
        <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>전체</button>
      </div>
    </div>
    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ui-caption">
      <span>개미들의 수다예요. 믿고 사면 책임 못 져요.</span>
      <span className="flex items-center gap-1"><i aria-hidden="true" className="inline-block h-3 w-1 rounded-sm bg-rose-500 dark:bg-[var(--dark-up)]" />오를 때 글</span>
      <span className="flex items-center gap-1"><i aria-hidden="true" className="inline-block h-3 w-1 rounded-sm bg-blue-500 dark:bg-[var(--dark-down)]" />내릴 때 글</span>
    </p>
    {shown.length ? <ul className="community-list mt-2 max-h-[28rem] divide-y divide-ui-border overflow-y-auto" aria-live="off">
      {shown.map(post => <Post key={post.number} post={post} now={now} />)}
    </ul> : <p className="py-8 text-center text-sm text-ui-caption">
      {scope === 'stock' ? name(symbol) + ' 이야기는 아직 조용해요.' : '아직 조용해요.'}
    </p>}
  </section>;
}

/**
 * 시세 머리 칸의 한 줄: 지금 고른 종목의 최신 글이 실시간으로 바뀐다(아직 없으면 전체 최신 글). 누르면 토론방으로 내려간다.
 */
export function LatestPost({ posts, now, symbol, onOpen }) {
  const post = posts.findLast(item => item.symbol === symbol) ?? posts.at(-1);
  if (!post) return null;
  const tone = post.tone === 'up' ? 'text-rose-700 dark:text-[var(--dark-up)]'
    : post.tone === 'down' ? 'text-blue-700 dark:text-[var(--dark-down)]' : 'text-ui-caption';
  return <button type="button" onClick={onOpen} title="종목 토론방으로"
    className="community-latest col-span-full flex min-w-0 items-center gap-2 rounded-lg bg-ui-subtle px-3 py-2 text-left text-sm hover:bg-ui-muted">
    <span aria-hidden="true" className={'shrink-0 ' + tone}>💬</span>
    <span key={post.number} className="community-latest-text min-w-0 flex-1 truncate">
      <b className="font-bold">{post.author}</b> <span className="text-ui-text">{post.text}</span>
    </span>
    <span className="shrink-0 text-xs text-ui-caption tabular-nums">{ago(Math.max(0, now - post.second))}</span>
  </button>;
}
