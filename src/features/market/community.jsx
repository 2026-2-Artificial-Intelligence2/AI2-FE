import React, { useState } from 'react';
import { clock } from '../../shared/format.js';

// 종목 토론방(구경만). 가상의 개미들이 시세·뉴스·찌라시·큰 거래에 반응해 서버가 올린 글을 보여 준다.
// 추천 수는 글이 오른 뒤 30초에 걸쳐 늘고, 댓글은 달린 시각이 지나야 보인다.
const SHOWN = 40;
const LIKE_GROW_SECONDS = 30;

const toneClass = {
  up: 'border-l-rose-400 dark:border-l-[var(--dark-up)]',
  down: 'border-l-blue-400 dark:border-l-[var(--dark-down)]',
  none: 'border-l-transparent',
};

function Post({ post, now }) {
  const age = Math.max(0, now - post.second);
  const likes = Math.min(post.likes, Math.ceil(post.likes * age / LIKE_GROW_SECONDS));
  const replies = post.replies.filter(reply => reply.second <= now);
  return <li className={'community-post border-l-2 py-2 pr-1 pl-2 ' + toneClass[post.tone]}>
    <div className="flex items-baseline justify-between gap-2 text-[11px] text-ui-caption">
      <span className="min-w-0 truncate font-bold text-ui-secondary">{post.author}</span>
      <span className="shrink-0 tabular-nums">{clock(post.second)}</span>
    </div>
    <p className="mt-0.5 text-xs leading-relaxed break-keep [overflow-wrap:anywhere]">
      {post.text}
    </p>
    {(likes > 0 || replies.length > 0) && <p className="mt-0.5 text-[11px] text-ui-caption tabular-nums">
      {likes > 0 && <span>👍 {likes}</span>}{likes > 0 && replies.length > 0 && ' · '}{replies.length > 0 && <span>댓글 {replies.length}</span>}
    </p>}
    {replies.length > 0 && <ul className="mt-1 space-y-0.5">
      {replies.map((reply, index) => <li key={index} className="text-[11px] leading-snug break-keep text-ui-secondary">
        <span aria-hidden="true">↳ </span><b className="font-semibold">{reply.author}</b> {reply.text}
      </li>)}
    </ul>}
  </li>;
}

export function Community({ posts, now, symbol, name }) {
  const [scope, setScope] = useState('stock');
  const shown = (scope === 'stock' ? posts.filter(post => post.symbol === symbol) : posts).slice(-SHOWN).reverse();
  return <section className="community panel min-w-0 p-3" aria-labelledby="community-title">
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
      <h3 id="community-title" className="flex items-center gap-1.5 text-sm font-bold">
        <span aria-hidden="true" className="community-live size-1.5 rounded-full bg-rose-500" />종목 토론방
      </h3>
      <div className="segments text-[11px]" aria-label="토론방 글 범위">
        <button type="button" aria-pressed={scope === 'stock'} onClick={() => setScope('stock')}>이 종목</button>
        <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>전체</button>
      </div>
    </div>
    {shown.length ? <ul className="community-list divide-y divide-ui-border overflow-y-auto" aria-live="off">
      {shown.map(post => <Post key={post.number} post={post} now={now} />)}
    </ul> : <p className="px-1 py-6 text-center text-xs text-ui-caption">
      {scope === 'stock' ? name(symbol) + ' 이야기는 아직 조용해요.' : '아직 조용해요.'}
    </p>}
    <p className="mt-2 px-1 text-[10px] leading-snug break-keep text-ui-caption">개미들의 수다예요. 믿고 사면 책임 못 져요.</p>
  </section>;
}
