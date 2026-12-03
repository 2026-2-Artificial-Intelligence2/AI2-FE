import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from './use-game.js';
import { useTheme } from './use-theme.js';
import { useVoice } from './use-voice.js';
import { VoicePanel } from './voice-panel.jsx';
import { SettingsPanel } from './settings-panel.jsx';
import { BossLine } from './boss-line.jsx';
import { LunchClock, LunchNotice } from './lunch-notice.jsx';
import { Icon, faCircleQuestion, faClock } from '../shared/ui/icon.jsx';
import { GuideDialog } from '../features/guide/guide-dialog.jsx';
import { AnnouncementsDialog } from './announcements-dialog.jsx';
import { useAnnouncementStatus } from './use-announcement-status.js';
import { TutorialHint, TutorialPrompt, useTutorialTarget } from '../features/guide/tutorial.jsx';
import { BossNearby } from './boss-nearby.jsx';
import { GameGauges } from './game-gauges.jsx';
import { enableSound, sfx } from '../shared/audio/spatial-audio.js';
import { duckMusic, setMusic } from '../shared/audio/music.js';
import { clock } from '../shared/format.js';
import { Market } from '../features/market/market.jsx';
import { Work } from '../features/work/work.jsx';
import { Results } from '../features/results/results.jsx';
import { Entry, Lobby } from '../features/lobby/lobby.jsx';
import { LeaveDialog } from '../features/lobby/leave-dialog.jsx';
import { Messenger } from '../features/messenger/messenger.jsx';
import { Meeting } from '../features/meeting/meeting.jsx';
import { Notifications } from './notifications.jsx';
import { SiteFooter } from './site-footer.jsx';
import { GameIntro } from './game-intro.jsx';
import { useNewVersion } from './use-new-version.js';
import { WorkAlerts } from '../features/work/work-alerts.jsx';
import { OfficeViewport } from '../features/office/office-viewport.jsx';
import { KeyHint, useShortcuts } from '../shared/ui/shortcuts.jsx';

const headerControl = 'control min-h-11 shrink-0 whitespace-nowrap px-2.5 sm:min-h-0 sm:px-3';

export function App() {
  const { game, send, office, dismissNews, dismissRecoveryCode, voiceSignals, maintenance, updateFinished,
    dismissUpdateFinished } = useGame();
  const newVersion = useNewVersion();
  const { theme, toggleTheme } = useTheme();
  const [inbox, setInbox] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [conversation, setConversation] = useState('ALL');
  const [lobbyMessenger, setLobbyMessenger] = useState(false);
  const [underMessenger, setUnderMessenger] = useState('WORK');
  const [returning, setReturning] = useState(null);
  const [looking, setLooking] = useState(false);
  const [officeReady, setOfficeReady] = useState(null);
  const [monitorVisible, setMonitorVisible] = useState(false);
  const [lastChat, setLastChat] = useState(0);
  const [lastNews, setLastNews] = useState(0);
  const { connected, room, view, market, desk, result, actionErrors, startingSolo } = game;
  const refreshAnnouncements = useCallback(() => send('ANNOUNCEMENTS'), [send]);
  const announcementsError = actionErrors.ANNOUNCEMENTS?.message;
  const hasUnreadAnnouncements = useAnnouncementStatus({
    active: connected && (!room || startingSolo), open: announcementsOpen,
    items: game.announcements, loading: game.announcementsLoading, error: announcementsError, refresh: refreshAnnouncements,
  });
  const voice = useVoice({ game, send, signals: voiceSignals });
  // 개발 서버에서만: 마이크 대신 합성음 등으로 음성 대화를 시험할 때 콘솔에서 쓴다(window.officeVoice.join(stream)).
  useEffect(() => {
    if (import.meta.env.DEV) window.officeVoice = voice;
  });
  // 장면별 음악: 대기실 → 근무 중 → 퇴근 뒤(가장 많이 잃은 사람은 따로). 방 밖에서는 끈다.
  // 방금 퇴근했으면 퇴근 종·팡파르·직원상 소리가 끝난 뒤 정산 음악을 켠다.
  const biggestLoser = Boolean(result?.awards?.find(award => award.award === 'biggestLoss')?.players.includes(result.you));
  const scene = !room || !connected ? null
    : result ? (biggestLoser ? 'loser' : 'result')
    : room.room.startedAt ? 'office'
    : startingSolo ? null : 'lobby';
  const sceneDelay = scene === 'result' || scene === 'loser' ? (result?.fresh ? 4.5 : 0) : 0;
  useEffect(() => { setMusic(scene, { delay: sceneDelay }); }, [scene, sceneDelay]);
  useEffect(() => () => setMusic(null), []);
  const bossWalking = Boolean(market?.walking);
  useEffect(() => { duckMusic(bossWalking); }, [bossWalking]);
  // 버튼을 누르면 작은 클릭음. 브라우저는 사용자가 누른 뒤에야 소리를 허락하므로 이때 소리도 켠다.
  useEffect(() => {
    const onClick = event => {
      if (!event.target.closest?.('button:not(:disabled)')) return;
      enableSound();
      sfx.click();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  const seated = view === 'WORK' || view === 'MARKET';
  const messaging = view === 'MESSENGER';
  const computer = seated || messaging;
  const solo = Boolean(room?.solo);
  const inLobby = Boolean(room && !room.room.startedAt && !startingSolo);
  const outsideRound = Boolean(room && (inLobby || result));
  const canOpenMessengerPopup = !solo && outsideRound && !inLobby;
  const messengerOpen = !solo && (inLobby || messaging || Boolean(returning) || (canOpenMessengerPopup && lobbyMessenger));
  const desktopView = messaging || returning ? underMessenger : view;
  const officeActive = computer && Boolean(office.current);
  const desktopShown = !officeActive || officeReady === false || (!looking && monitorVisible);
  const tutorial = market?.tutorial?.step ? market.tutorial : null;
  const desktopInteractive = desktopShown && view !== 'MEETING' && !tutorial?.paused;
  useTutorialTarget(tutorial, desktopShown);
  const closingSoon = market?.remainingSeconds <= 120;
  const host = room?.you === room?.room.hostId;
  const name = symbol => game.stocks.find(stock => stock.id === symbol)?.name ?? symbol;

  // 방장이 게임 중에 나가 모두 대기실로 돌아오면(새 판) 열려 있던 창을 닫는다.
  useEffect(() => {
    setActiveDialog(null);
  }, [room?.code, room?.round]);

  useEffect(() => {
    if (!officeActive) {
      setLooking(false);
      setOfficeReady(null);
      setMonitorVisible(false);
    }
  }, [officeActive]);

  useEffect(() => {
    if (!officeActive || looking || officeReady !== true) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setMonitorVisible(true), reducedMotion ? 0 : 820);
    return () => clearTimeout(timer);
  }, [officeActive, looking, officeReady]);

  useEffect(() => {
    if (!computer || !connected || looking) setInbox(false);
  }, [computer, connected, looking]);

  useEffect(() => {
    setLastChat(0);
    setLastNews(0);
  }, [room?.code, room?.round]);

  useEffect(() => {
    if (messengerOpen) setLastChat(game.chats.at(-1)?.id ?? 0);
  }, [messengerOpen, game.chats]);

  useEffect(() => {
    if (inbox) setLastNews(game.history.at(-1)?.number ?? 0);
  }, [inbox, game.history]);

  useEffect(() => {
    if (!room || view === 'MEETING') setActiveDialog(null);
  }, [room, view]);

  function switchView() {
    if (tutorial && !['OPEN_MARKET', 'BOSS', 'REOPEN_MARKET'].includes(tutorial.step)) return;
    enableSound();
    if (looking) {
      returnToMonitor();
      if (view !== 'WORK' || tutorial) return;
    }
    send('SWITCH');
  }

  function openMessenger(target) {
    if (solo) return;
    setConversation(typeof target === 'string' ? target : 'ALL');
    if (canOpenMessengerPopup) {
      setLobbyMessenger(true);
    } else if (seated) {
      enableSound();
      if (send('MESSENGER')) setUnderMessenger(view);
    }
  }

  function closeMessenger(goToWork = false) {
    if (!messaging) {
      setLobbyMessenger(false);
      return;
    }
    if (returning) return;
    if (send('SWITCH') && underMessenger === 'MARKET' && !goToWork) {
      setReturning({ waitingFor: 'WORK', error: game.lastViewError });
    }
  }

  useEffect(() => {
    if (!canOpenMessengerPopup) setLobbyMessenger(false);
  }, [canOpenMessengerPopup]);

  useEffect(() => {
    if (!returning) return;
    if (!connected || !computer || game.lastViewError !== returning.error || view === 'MARKET') {
      setReturning(null);
    } else if (view === 'WORK' && returning.waitingFor === 'WORK') {
      // 서버의 SWITCH는 메신저에서 업무로 돌아온 뒤에만 주식 창을 열 수 있다.
      if (send('SWITCH')) setReturning({ ...returning, waitingFor: 'MARKET' });
      else setReturning(null);
    }
  }, [returning, connected, computer, view, send, game.lastViewError]);

  function toggleInbox() {
    setInbox(open => !open);
  }

  useShortcuts(connected && (computer || outsideRound), {
    Tab: computer && (desktopInteractive || looking) ? switchView : undefined,
    // Q: 주변 보기를 켜고 끈다. 둘러보는 중에는 스페이스바를 누르고 있는 동안 춤(아래 useEffect).
    KeyQ: seated && officeReady && (!tutorial || tutorial.step === 'LOOK') ? lookAround : undefined,
    KeyM: !solo && ((seated && desktopInteractive) || canOpenMessengerPopup) ? openMessenger : undefined,
    KeyN: computer && desktopInteractive ? toggleInbox : undefined,
    Escape: looking ? returnToMonitor : inbox ? () => setInbox(false) : undefined,
  });

  useEffect(() => {
    if (inbox && computer && connected) send('NEWS HISTORY');
  }, [inbox, computer, connected, send]);

  // 춤: 둘러보는 동안 스페이스바를 누르고 있으면 춘다. 떼거나, 창을 벗어나거나, 둘러보기를 끝내면 멈춘다.
  const dancingRef = useRef(false);
  const sendRef = useRef(send);
  sendRef.current = send;
  const setDancing = useCallback(on => {
    if (dancingRef.current === on) return;
    dancingRef.current = on;
    sendRef.current(on ? 'DANCE ON' : 'DANCE OFF');
  }, []);
  useEffect(() => {
    if (!looking) {
      setDancing(false);
      return;
    }
    const down = event => {
      if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
          document.querySelector('dialog:modal') || event.target.closest?.('input, textarea, [contenteditable]')) return;
      event.preventDefault();
      setDancing(true);
    };
    const up = event => {
      if (event.code !== 'Space') return;
      event.preventDefault();               // 포커스된 버튼이 스페이스로 눌리지 않게
      setDancing(false);
    };
    const stop = () => setDancing(false);
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('keydown', down);
    document.addEventListener('keyup', up);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('keydown', down);
      document.removeEventListener('keyup', up);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', hidden);
      stop();
    };
  }, [looking, setDancing]);

  function lookAround() {
    if (!officeReady || (tutorial && (tutorial.paused || tutorial.step !== 'LOOK'))) return;
    if (looking) {
      returnToMonitor();
      return;
    }
    setMonitorVisible(false);
    setLooking(true);
  }

  function tutorialAction(step) {
    if (tutorial?.step !== step || tutorial.paused) return;
    if (send('TUTORIAL ACTION ' + step) && step === 'NEWS') setInbox(false);
  }

  function returnToMonitor() {
    if (looking) setDancing(false);
    setLooking(false);
    if (looking) tutorialAction('LOOK');
  }

  function endTutorial(openGuide = false) {
    if (send('LEAVE') && openGuide) setGuideOpen(true);
  }

  const gauges = <GameGauges game={game} />;
  const messenger = room && messengerOpen && <Messenger key={'messenger-' + room.code + '-' + room.round} game={game}
    send={send} initialChannel={conversation} docked={inLobby} playing={!outsideRound} closing={Boolean(returning)} onDismiss={closeMessenger} />;

  // 처음 하는 사람을 위한 도움말(실제 화면에 표시를 겹친 설명). 언제든 머리줄에서 연다.
  const helpButton = <button type="button" className={headerControl + ' inline-flex items-center gap-1.5'} aria-haspopup="dialog"
    onClick={() => setGuideOpen(true)}><Icon icon={faCircleQuestion} /><span className="hidden sm:inline">도움말</span><span className="sr-only sm:hidden">도움말</span></button>;

  // 도움말·설정·나가기. 넓은 화면은 아래 줄 끝에, 휴대폰은 제목 줄에 둔다(한 번에 하나만 보인다).
  const utilityButtons = <>
    {helpButton}
    <SettingsPanel theme={theme} onToggleTheme={toggleTheme} />
    <button type="button" className={headerControl} aria-haspopup="dialog" disabled={!connected}
      onClick={() => setActiveDialog('leave')}>나가기</button>
  </>;

  const footerVisible = !room || startingSolo || Boolean(result);

  return <>
    {officeActive && <OfficeViewport office={office} market={market} players={room.room.players}
      micLevels={connected ? game.micLevels : undefined}
      looking={looking} focused={!looking} paused={Boolean(tutorial?.paused && desktopShown)} onReady={setOfficeReady}
      onReturn={returnToMonitor} onDance={!tutorial || tutorial.step === 'LOOK' ? setDancing : undefined} />}
    {looking && tutorial?.step === 'LOOK' && <p
      className="pointer-events-none fixed top-4 left-1/2 z-30 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg bg-slate-900/90 px-3 py-2 text-center text-sm text-white">
      화면을 끌어 둘러보세요. <b>춤</b> 버튼<span className="touch-hidden">(스페이스바)</span>을 3초간 누르면 수수료 면제권을 받아요.
      끝나면 <b>모니터 보기</b>로 돌아오세요.
    </p>}
    {view === 'MEETING' && <Meeting key={game.meetingStarted + ':' + game.meetingCharacter}
      reason={game.meeting} startedAt={game.meetingStarted} character={game.meetingCharacter} />}
    <main inert={!desktopInteractive} data-monitor={desktopShown}
      className={(officeActive ? 'game-desktop ' : '') + 'min-h-screen'}>
      <div className={'mx-auto max-w-[1520px] space-y-4 px-4 py-5 sm:px-7'
        + (footerVisible ? ' flex min-h-dvh flex-col' : '')}>
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-ui-border pb-4 sm:flex sm:flex-wrap">
          <h1 className="text-lg font-extrabold tracking-tight">부장님 몰래</h1>
          {computer && desktopShown && !result && <BossLine boss={market?.boss} />}
          <div className="flex items-center gap-2 text-sm sm:ml-auto">
            {/* 방 안에서는 설정을 나가기 왼쪽에 둔다(자주 누르지 않으니 끝으로). */}
            {(!room || startingSolo) && <>
              {helpButton}
              <button type="button" className={headerControl + ' relative'} aria-haspopup="dialog"
                aria-label={hasUnreadAnnouncements ? '공지, 새 공지 있음' : undefined}
                onClick={() => {
                  refreshAnnouncements();
                  setAnnouncementsOpen(true);
                }}>
                공지
                {hasUnreadAnnouncements && <span aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-rose-600 ring-2 ring-ui-surface" />}
              </button>
              <SettingsPanel theme={theme} onToggleTheme={toggleTheme} />
            </>}
            {room && !solo && <VoicePanel voice={voice} connected={connected} serverError={actionErrors.VOICE?.message} />}
            {/* 휴대폰: 도움말·설정·나가기를 제목 줄에 둔다(아래 줄은 시간·화면 전환 버튼만, 넘치면 줄바꿈). */}
            {room && !startingSolo && <span className="flex items-center gap-1.5 sm:hidden">{utilityButtons}</span>}
          </div>
          {room && !startingSolo && <div className="col-span-full flex min-w-0 flex-wrap items-center gap-1.5 text-sm sm:gap-2">
            {/* 퇴근까지 남은 시간: 점심시간 표시와 같은 알약 모양. 마지막 2분은 빨갛게 "장 마감 임박". */}
            {market && !result && <span id="clock" data-closing={closingSoon || undefined}
              className="clock-chip inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums sm:text-sm">
              <Icon icon={faClock} className="text-[0.85em]" />
              <span>퇴근까지</span>
              <b className="grid">
                {/* 자리수가 같으면 폭이 그대로(숫자 고정폭)라, 초가 바뀌어도 옆 칸이 흔들리지 않는다. */}
                <span aria-hidden="true" className="invisible col-start-1 row-start-1">{clock(market.remainingSeconds).replace(/\d/g, '0')}</span>
                <span className="col-start-1 row-start-1">{clock(market.remainingSeconds)}</span>
              </b>
              {closingSoon && <span className="sr-only sm:not-sr-only">· 장 마감 임박</span>}
            </span>}
            {market && !result && !tutorial && <LunchClock market={market} />}
            {canOpenMessengerPopup && <button className={headerControl} disabled={!connected} aria-haspopup="dialog"
              aria-keyshortcuts="M" onClick={openMessenger}>메신저<span className="hidden sm:inline"><KeyHint>M</KeyHint></span></button>}
            {computer && <>
              {seated && <button className={headerControl} id="look" disabled={!connected || !officeReady || Boolean(tutorial && tutorial.step !== 'LOOK')}
                aria-keyshortcuts="Q" onClick={lookAround}>주변 보기<span className="hidden lg:inline"><KeyHint>Q</KeyHint></span></button>}
              <button className={headerControl} id="switchView" disabled={!connected || Boolean(tutorial && !['OPEN_MARKET', 'BOSS', 'REOPEN_MARKET'].includes(tutorial.step))} aria-keyshortcuts="Tab" onClick={switchView}>
                {view === 'WORK' ? '주식으로' : '업무로'}<span className="hidden lg:inline"><KeyHint>Tab</KeyHint></span>
              </button>
            </>}
            <span className="hidden items-center gap-2 sm:flex">{utilityButtons}</span>
          </div>}
        </header>
        {newVersion && <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-sky-300 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-950 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100">
          <span>새 버전이 나왔어요. 새로고침하면 바뀌어요{room?.room?.startedAt && !result ? ' (진행 중인 판은 그대로 이어져요)' : ''}.</span>
          <button type="button" className="primary-action ml-auto rounded-md px-3 py-1 font-bold" onClick={() => location.reload()}>새로고침</button>
        </div>}
        {updateFinished && !maintenance && <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100">
          <span>업데이트가 끝났어요. 새 방을 만들 수 있어요.</span>
          <button type="button" className="ml-auto rounded-md border border-emerald-300 px-2.5 py-0.5 text-xs dark:border-emerald-700"
            onClick={dismissUpdateFinished}>닫기</button>
        </div>}
        {maintenance && <div role="status" className="rounded-lg border border-amber-400 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-200">
          {maintenance}
        </div>}
        {desk && !result && !tutorial && <WorkAlerts desk={desk} second={market?.second} connected={connected} send={send} />}
        {tutorial && !tutorial.paused && <TutorialHint tutorial={tutorial} officeReady={officeReady}
          connected={connected} onAction={() => tutorialAction(tutorial.step)} />}
        {computer && desktopShown && <Notifications game={game} inbox={inbox} toggleInbox={toggleInbox}
          messengerOpen={messengerOpen} openMessenger={openMessenger} lastChat={lastChat} lastNews={lastNews} dismissNews={dismissNews}
          nearby={<BossNearby market={market} />}
          onConfirmNews={!tutorial?.paused && tutorial?.eventReady && ['RUMOR', 'NEWS'].includes(tutorial.step)
            ? () => tutorialAction(tutorial.step) : undefined} />}
        {room && !startingSolo && !inLobby && (game.status || actionErrors.VIEW || actionErrors.GENERAL || (!activeDialog && game.notice)) &&
          <div role="status" className="panel px-4 py-3 text-sm text-ui-secondary">
            {game.status || actionErrors.VIEW?.message || actionErrors.GENERAL?.message || game.notice?.message}
          </div>}
        {(!room || startingSolo) && <Entry onGuide={() => setGuideOpen(true)} onTutorial={() => send('TUTORIAL')} connected={connected && !startingSolo} send={send} status={game.status}
          account={game.account} accountNotice={game.accountNotice} actionErrors={actionErrors} startingSolo={startingSolo}
          leaderboard={game.leaderboard} leaderboardMonth={game.leaderboardMonth} leaderboardPage={game.leaderboardPage} />}
        {inLobby && <Lobby key={'lobby-' + room.code + '-' + room.round} game={game} host={host} send={send}
          messenger={messenger} />}
        {desk && !result && <Work game={game} visible={desktopView === 'WORK'} active={desktopInteractive && view === 'WORK' && !messengerOpen} gauges={gauges} send={send} />}
        {market && !result && <Market visible={desktopView === 'MARKET'} active={desktopInteractive && !messengerOpen && view === 'MARKET'} game={game} name={name} gauges={gauges} theme={theme} send={send} tutorial={tutorial} onTutorialAction={tutorialAction} />}
        {result && <Results result={result} name={name} host={host} solo={solo} connected={connected} send={send}
          restartError={actionErrors.RESTART?.message} shareError={actionErrors.SHARE?.message}
          recordId={room ? room.code + '-' + room.round : null} minutes={room ? Math.round(room.sessionSeconds / 60) : null} />}
        {!inLobby && messenger}
        {computer && desktopShown && !result && !tutorial && <LunchNotice market={market} />}
        {guideOpen && <GuideDialog onDismiss={() => setGuideOpen(false)} />}
        {announcementsOpen && <AnnouncementsDialog items={game.announcements} connected={connected}
          loading={game.announcementsLoading} error={announcementsError} onRetry={refreshAnnouncements}
          onDismiss={() => setAnnouncementsOpen(false)} />}
        {activeDialog === 'leave' && room && view !== 'MEETING' &&
          <LeaveDialog game={game} host={host} send={send} onDismiss={() => setActiveDialog(null)} />}
        {!room && !startingSolo && <GameIntro />}
        {footerVisible && <SiteFooter onGuide={() => setGuideOpen(true)} />}
      </div>
    </main>
    {tutorial?.paused && desktopShown && <TutorialPrompt key={tutorial.step} tutorial={tutorial} connected={connected}
      stockName={name(tutorial.symbol)} realizedWon={market.portfolio.realizedWon} onFinish={endTutorial}
      onContinue={() => send('TUTORIAL CONTINUE ' + tutorial.step)} />}
  </>;
}
