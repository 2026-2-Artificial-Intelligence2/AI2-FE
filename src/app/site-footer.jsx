import React from 'react';

// 첫 화면과 최종 결과 화면 아래에 표시하는 푸터.
export function SiteFooter({ onGuide }) {
  const link = 'rounded px-1 py-0.5 hover:text-ui-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2';
  return <footer className="mt-auto flex flex-col items-center gap-2 border-t border-ui-border pt-5 pb-2 text-xs text-ui-secondary sm:flex-row sm:justify-between">
    <span>© 2026 부장님 몰래</span>
    <nav aria-label="사이트 정보" className="flex flex-wrap justify-center gap-x-3 gap-y-1">
      <button type="button" className={link} onClick={onGuide}>게임 방법</button>
      <a className={link} href="/terms.html">이용약관</a>
      <a className={link + ' font-semibold'} href="/privacy.html">개인정보처리방침</a>
      <a className={link} href="mailto:mollaepro@gmail.com">문의하기</a>
    </nav>
  </footer>;
}
