import { useEffect, useState } from 'react';

const CHECK_MS = 60_000;

/**
 * 화면(FE)만 새로 배포되면 열려 있던 화면은 예전 코드를 계속 쓴다. 1분마다(그리고 탭으로 돌아올 때)
 * version.json을 읽어 지금 화면의 빌드 번호와 다르면 true. 개발 서버에서는 보지 않는다.
 */
export function useNewVersion() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (import.meta.env.DEV || available) return;
    let stopped = false;
    async function check() {
      try {
        const response = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
        if (!response.ok) return;
        const { build } = await response.json();
        if (!stopped && build && build !== __BUILD_ID__) setAvailable(true);
      } catch { /* 연결이 잠깐 끊겼을 때는 다음에 다시 본다 */ }
    }
    const timer = setInterval(check, CHECK_MS);
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [available]);
  return available;
}
