import React from 'react';

// 첫 화면의 게임 소개. 글은 index.html의 #game-intro에 한 번만 쓴다.
// 검색 로봇은 자바스크립트 없이도 그 글을 읽고, React가 #root를 비우기 전에 여기서 가져와 사람에게도 같은 글을 보여 준다.
// (main.jsx의 createRoot보다 먼저 읽혀야 하므로 모듈이 불러와질 때 바로 읽는다.)
const html = document.getElementById('game-intro')?.innerHTML ?? '';

export function GameIntro() {
  if (!html) return null;
  return <section aria-labelledby="intro-title" className="panel mx-auto w-full max-w-[72rem] p-5 sm:p-8"
    dangerouslySetInnerHTML={{ __html: html }} />;
}
