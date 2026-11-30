import React, { useEffect, useRef } from 'react';
import { KeyHint } from '../../shared/ui/shortcuts.jsx';

/** 춤 안내: 춘 초(채우면 면제권 한 장), 모은 면제권, 부장님이 고개를 드는지. */
function DanceHud({ dance, glance, onDance }) {
  if (!dance) return null;
  const { dancing, progress, needed, waivers, maxWaivers, fineWon } = dance;
  const full = waivers >= maxWaivers;
  const hold = on => event => {
    event.preventDefault();
    if (on) event.currentTarget.setPointerCapture?.(event.pointerId);
    onDance(on);
  };
  return <>
    {(glance === 'warn' || glance === 'look') && <p role="alert" data-glance={glance}
      className="dance-alert pointer-events-none fixed top-6 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-sm font-bold text-white shadow-lg">
      {glance === 'warn' ? '👀 부장님이 고개를 들어요!' : '👀 부장님이 보고 있어요!'}
    </p>}
    <div className="flex items-center gap-2 rounded-full bg-slate-950/60 py-1 pr-1 pl-3 text-white backdrop-blur-sm">
      <span className="text-xs whitespace-nowrap tabular-nums" title={`들키지 않고 ${needed}초 추면 수수료 면제권 한 장(최대 ${maxWaivers}장). 들키면 벌금 ${fineWon.toLocaleString('ko-KR')}원`}>
        면제권 <b>{waivers}/{maxWaivers}</b>
        {!full && <span aria-hidden="true" className="ml-1.5 tracking-tighter">
          {Array.from({ length: needed }, (_, i) => <span key={i} className={i < progress ? 'text-amber-300' : 'opacity-40'}>●</span>)}
        </span>}
      </span>
      <button type="button" aria-pressed={dancing} className="dance-button rounded-full px-3 py-1.5 text-sm font-bold select-none"
        onPointerDown={hold(true)} onPointerUp={hold(false)} onPointerCancel={hold(false)} onLostPointerCapture={() => onDance(false)}
        onContextMenu={event => event.preventDefault()}>
        💃 춤 <span className="touch-hidden text-xs font-normal opacity-80">Space 꾹</span><span className="touch-only text-xs font-normal opacity-80">꾹 누르기</span>
      </button>
    </div>
  </>;
}

export function OfficeViewport({ office, market, players, micLevels, focused, looking, paused, onReady, onReturn, onDance }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const pointer = useRef(null);
  const settings = useRef(null);
  settings.current = { focused, players, micLevels, paused };

  useEffect(() => {
    let closed = false;
    let release;
    import('./office.js').then(renderer => {
      if (closed) return;
      renderer.setOfficePlayers(settings.current.players);
      renderer.setOfficeMicLevels(settings.current.micLevels);
      renderer.updateOffice(office.current);
      release = renderer.mountOffice(canvas.current);
      scene.current = renderer;
      renderer.setOfficeFocus(settings.current.focused);
      renderer.setOfficePaused(settings.current.paused);
      onReady(true);
    }).catch(() => {
      if (!closed) onReady(false);
    });
    return () => {
      closed = true;
      scene.current = null;
      release?.();
    };
  }, [office, onReady]);

  useEffect(() => {
    scene.current?.setOfficePlayers(players);
    scene.current?.updateOffice(office.current);
  }, [office, market, players]);

  useEffect(() => {
    scene.current?.setOfficeMicLevels(micLevels);
  }, [micLevels]);

  useEffect(() => {
    scene.current?.setOfficeFocus(focused);
  }, [focused]);

  useEffect(() => {
    scene.current?.setOfficePaused(paused);
  }, [paused]);

  return <section id="office" data-looking={looking} className="office-viewport" aria-label="3D 사무실">
    <canvas ref={canvas} id="officeCanvas" aria-label="좌석에서 본 사무실"
      onPointerDown={event => {
        if (!looking || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }}
      onPointerMove={event => {
        const start = pointer.current;
        if (start?.id !== event.pointerId) return;
        scene.current?.turnOffice(event.clientX - start.x, event.clientY - start.y);
        pointer.current = { id: start.id, x: event.clientX, y: event.clientY };
      }}
      onLostPointerCapture={() => { pointer.current = null; }}
    />
    {looking && <footer>
      {/* 3D 장면 위라 어두운 알약 바탕을 깔아 읽히게 한다. 터치 화면에서는 "끌어서". */}
      <span className="rounded-full bg-slate-950/60 px-3 py-1 text-white backdrop-blur-sm">
        <span className="touch-hidden">드래그해서</span><span className="touch-only">끌어서</span> 둘러보기
      </span>
      {onDance && <DanceHud dance={market?.dance} glance={market?.boss?.glance} onDance={onDance} />}
      <button id="back" className="control text-ui-text" type="button" onClick={onReturn}>모니터 보기 <KeyHint>Q</KeyHint></button>
    </footer>}
  </section>;
}
