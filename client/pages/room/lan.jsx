import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuthStore } from '../../store';
import {
  createLanRoom,
  joinLanRoom,
  startLanGame,
  submitLanAnswer,
  leaveLanRoom,
  subscribeLanEvent,
  refreshLanServerAuth,
  getLanResults,
} from '../../services/lanMultiplayer.service';

export default function LanMultiplayerPage() {
  const user = useAuthStore((state) => state.user);
  const [serverUrl, setServerUrl] = useState('');
  const [quizId, setQuizId] = useState('');
  const [mode, setMode] = useState('rush');
  const [playerLimit, setPlayerLimit] = useState('10');
  const [roomCode, setRoomCode] = useState('');
  const [grantId, setGrantId] = useState('');
  const [room, setRoom] = useState(null);
  const [questionState, setQuestionState] = useState(null);
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [waitingForOthers, setWaitingForOthers] = useState(false);
  const [score, setScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [finalResult, setFinalResult] = useState(null);
  const [resultSaved, setResultSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const activeQuestionIdRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const cleanups = [
      subscribeLanEvent('room:state', (nextRoom) => setRoom(nextRoom)),
      subscribeLanEvent('room:closed', () => {
        setRoom(null);
        setQuestionState(null);
        setError('The room is no longer available.');
      }),
      subscribeLanEvent('game:started', () => setError('')),
      subscribeLanEvent('game:question', (payload) => {
        if (payload.userId && payload.userId !== user?.uid) return;
        activeQuestionIdRef.current = payload.question?.id ?? null;
        setQuestionState({ ...payload, remainingMs: payload.question?.durationMs ?? 20_000 });
        setSelectedChoiceId(null);
        setAnswered(false);
        setWaitingForOthers(false);
      }),
      subscribeLanEvent('game:resume', (snapshot) => {
        setRoom(snapshot.room);
        setScore(snapshot.player?.score ?? 0);
        setLeaderboard((snapshot.room?.players ?? []).map(player => ({ userId: player.userId, displayName: player.displayName, score: player.score, correctCount: player.correctCount })));
        setWaitingForOthers(snapshot.player?.finished === true);
        if (snapshot.question) {
          activeQuestionIdRef.current = snapshot.question.question?.id ?? null;
          setQuestionState({
            code: snapshot.room?.code,
            index: snapshot.question.index,
            total: snapshot.question.total,
            question: snapshot.question.question,
            remainingMs: snapshot.question.remainingMs,
          });
          setAnswered(snapshot.question.answered === true);
        } else {
          activeQuestionIdRef.current = null;
          setQuestionState(null);
        }
      }),
      subscribeLanEvent('game:answer-rejected', (payload) => {
        if (activeQuestionIdRef.current !== payload.questionId) return;
        setAnswered(false);
        setSelectedChoiceId(null);
        setError(payload.message ?? 'Your answer was not accepted.');
      }),
      subscribeLanEvent('game:score', (payload) => {
        setScore(payload.score ?? 0);
        if (activeQuestionIdRef.current === payload.questionId) setAnswered(true);
      }),
      subscribeLanEvent('game:leaderboard', (rows) => setLeaderboard(Array.isArray(rows) ? rows : [])),
      subscribeLanEvent('game:question-expired', (payload) => {
        if (payload.unansweredUserIds?.includes(user?.uid)) setAnswered(true);
      }),
      subscribeLanEvent('normal:player-finished', () => {
        setAnswered(true);
        setQuestionState(null);
        setWaitingForOthers(true);
      }),
      subscribeLanEvent('game:finished', (result) => {
        activeQuestionIdRef.current = null;
        setFinalResult(result);
        setQuestionState(null);
        setWaitingForOthers(false);
        refreshLanServerAuth().catch(() => {});
        getLanResults(result.code).then(() => setResultSaved(true)).catch(() => setResultSaved(false));
      }),
      subscribeLanEvent('game:results-persisted', () => setResultSaved(true)),
      subscribeLanEvent('game:results-pending', () => setResultSaved(false)),
    ];
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [user?.uid]);

  const activeQuestion = questionState?.question ?? null;
  const remainingMs = useMemo(() => {
    if (!activeQuestion?.startedAt || !activeQuestion?.durationMs) return questionState?.remainingMs ?? 0;
    return Math.max(0, activeQuestion.startedAt + activeQuestion.durationMs - now);
  }, [activeQuestion, questionState?.remainingMs, now]);

  async function runAction(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      setError(cause?.message ?? 'The LAN multiplayer request failed.');
    } finally {
      setBusy(false);
    }
  }

  function handleCreate() {
    return runAction(async () => {
      const created = await createLanRoom({
        serverUrl: serverUrl.trim(),
        quizId: quizId.trim(),
        mode,
        playerLimit: Number(playerLimit),
      });
      setRoom(created);
      setRoomCode(created.code);
      setGrantId(created.grantId);
      setFinalResult(null);
      setResultSaved(null);
    });
  }

  function handleJoin() {
    return runAction(async () => {
      const joined = await joinLanRoom({
        serverUrl: serverUrl.trim(),
        roomCode: roomCode.trim(),
        grantId: grantId.trim(),
      });
      setRoom(joined);
      setFinalResult(null);
      setResultSaved(null);
    });
  }

  function handleAnswer(choiceId) {
    if (!room?.code || !activeQuestion || answered || busy) return;
    setSelectedChoiceId(choiceId);
    setAnswered(true);
    const sent = submitLanAnswer(room.code, activeQuestion.id, choiceId);
    if (!sent) {
      setAnswered(false);
      setSelectedChoiceId(null);
      setError('The LAN connection is not ready. Reconnect before answering.');
    }
  }

  function handleStart() {
    return runAction(async () => {
      if (!startLanGame(room.code)) throw new Error('The LAN connection is not ready.');
    });
  }

  function handleLeave() {
    if (room?.code) leaveLanRoom(room.code);
    setRoom(null);
    setQuestionState(null);
    setWaitingForOthers(false);
    setFinalResult(null);
    setResultSaved(null);
    setLeaderboard([]);
    setError('');
  }

  const isHost = room?.ownerId === user?.uid;
  const choices = activeQuestion?.choices ?? [];

  return (
    <main className="min-h-[100dvh] bg-[var(--md-sys-color-surface)] px-4 py-8 text-[var(--md-sys-color-on-surface)] sm:px-6">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R multiplayer</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Local Wi-Fi room</h1>
          <p className="max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Play through a dedicated server on the same network. Players still need internet access for sign-in, quiz delivery, authorization, and saving results.
          </p>
        </header>

        {!room && !finalResult && (
          <section className="grid gap-5 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:grid-cols-2 sm:p-7">
            <div className="space-y-4 sm:col-span-2">
              <label className="block space-y-1.5 text-sm font-semibold">
                LAN server URL
                <input value={serverUrl} onChange={(event) => setServerUrl(event.target.value)} placeholder="https://192.168.1.20:4174" className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 font-normal outline-none focus:border-[var(--md-sys-color-primary)]" />
              </label>
              <p className="text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">Use the secure HTTPS address configured for your LAN server. Browsers block insecure HTTP connections from the HTTPS Kyu-R website.</p>
            </div>
            <div className="space-y-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
              <h2 className="font-bold">Create a room</h2>
              <label className="block space-y-1.5 text-sm font-medium">
                Published quiz ID
                <input value={quizId} onChange={(event) => setQuizId(event.target.value)} placeholder="Quiz UUID" className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 font-normal outline-none focus:border-[var(--md-sys-color-primary)]" />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                Game mode
                <select value={mode} onChange={(event) => setMode(event.target.value)} className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3">
                  <option value="rush">Rush</option>
                  <option value="normal">Normal</option>
                </select>
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                Player limit
                <input type="number" min="2" max="50" value={playerLimit} onChange={(event) => setPlayerLimit(event.target.value)} className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 font-normal" />
              </label>
              <button type="button" disabled={busy || !serverUrl.trim() || !quizId.trim()} onClick={handleCreate} className="min-h-11 w-full rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{busy ? 'Connecting…' : 'Create LAN room'}</button>
            </div>
            <div className="space-y-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] p-4">
              <h2 className="font-bold">Join a room</h2>
              <label className="block space-y-1.5 text-sm font-medium">
                Six-digit room code
                <input inputMode="numeric" maxLength={6} value={roomCode} onChange={(event) => setRoomCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 font-normal" />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                Room authorization ID
                <input value={grantId} onChange={(event) => setGrantId(event.target.value)} placeholder="Grant UUID from host" className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 font-normal" />
              </label>
              <button type="button" disabled={busy || !serverUrl.trim() || roomCode.length !== 6 || !grantId.trim()} onClick={handleJoin} className="min-h-11 w-full rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold disabled:opacity-50">{busy ? 'Connecting…' : 'Join LAN room'}</button>
            </div>
          </section>
        )}

        {error && <p role="alert" className="rounded-xl border border-[var(--md-sys-color-error)]/40 bg-[var(--md-sys-color-error-container)] px-4 py-3 text-sm text-[var(--md-sys-color-on-error-container)]">{error}</p>}

        {room && !finalResult && (
          <section className="space-y-5 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Room code</p>
                <p className="text-4xl font-bold tracking-[0.18em] tabular-nums">{room.code}</p>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">{room.quizTitle} · {room.mode === 'rush' ? 'Rush' : 'Normal'} mode</p>
              </div>
              <button type="button" onClick={handleLeave} className="min-h-10 rounded-full border border-[var(--md-sys-color-outline)] px-4 text-sm font-semibold">Leave room</button>
            </div>
            {isHost && <div className="rounded-xl bg-[var(--md-sys-color-surface-container)] p-3 text-xs leading-5"><strong>Share authorization ID with players:</strong><p className="break-all select-all">{room.grantId ?? grantId}</p></div>}
            {!activeQuestion && room.status === 'waiting' && (
              <div className="space-y-4">
                <h2 className="font-bold">Players ({room.players?.length ?? 0}/{room.playerLimit})</h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {(room.players ?? []).map((player) => <li key={player.userId} className="rounded-xl border border-[var(--md-sys-color-outline-variant)] px-3 py-2 text-sm">{player.displayName}{player.userId === room.ownerId ? ' · Host' : ''}</li>)}
                </ul>
                {isHost && <button type="button" disabled={busy || (room.players?.length ?? 0) < 2} onClick={handleStart} className="min-h-11 rounded-full bg-[var(--md-sys-color-primary)] px-6 text-sm font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">Start game</button>}
                {!isHost && <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Waiting for the host to start the match.</p>}
              </div>
            )}
            {waitingForOthers && !finalResult && (
              <div className="rounded-2xl bg-[var(--md-sys-color-surface-container)] p-6 text-center">
                <h2 className="text-xl font-bold">You're all done</h2>
                <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">Your answers are locked. Waiting for the other players to finish.</p>
                <p className="mt-3 text-sm font-semibold tabular-nums">Your score: {score}</p>
              </div>
            )}
            {activeQuestion && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">Question {(questionState.index ?? 0) + 1} of {questionState.total}</span>
                  <span className="font-bold tabular-nums">{Math.ceil(remainingMs / 1000)}s</span>
                </div>
                <div className="rounded-2xl bg-[var(--md-sys-color-surface-container)] p-5">
                  <p className="text-lg font-semibold leading-7">{activeQuestion.text}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {choices.map((choice) => (
                    <button key={choice.id} type="button" disabled={answered || remainingMs <= 0} onClick={() => handleAnswer(choice.id)} className={`min-h-14 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${selectedChoiceId === choice.id ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)]' : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]'} disabled:cursor-not-allowed disabled:opacity-60`}>{choice.text}</button>
                  ))}
                </div>
                <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Score: {score} · {answered ? 'Answer locked' : 'Choose one answer'}</p>
              </div>
            )}
            {leaderboard.length > 0 && <div className="space-y-2"><h2 className="font-bold">Leaderboard</h2>{leaderboard.map((player, index) => <div key={player.userId} className="flex justify-between rounded-xl border border-[var(--md-sys-color-outline-variant)] px-3 py-2 text-sm"><span>{index + 1}. {player.displayName}</span><strong className="tabular-nums">{player.score}</strong></div>)}</div>}
          </section>
        )}

        {finalResult && (
          <section className="space-y-4 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-7">
            <h2 className="text-2xl font-bold">Match complete</h2>
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">{resultSaved === true ? 'Results saved to your Kyu-R account.' : 'Results are queued locally and will retry when a participant reconnects.'}</p>
            <ol className="space-y-2">{(finalResult.rankings ?? []).map((player) => <li key={player.userId} className="flex items-center justify-between rounded-xl border border-[var(--md-sys-color-outline-variant)] px-4 py-3"><span>#{player.rank} · {player.displayName}</span><strong className="tabular-nums">{player.score}</strong></li>)}</ol>
            <button type="button" onClick={handleLeave} className="min-h-11 rounded-full bg-[var(--md-sys-color-primary)] px-6 text-sm font-semibold text-[var(--md-sys-color-on-primary)]">Return to LAN setup</button>
          </section>
        )}

        <p className="text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">The room host runs the authoritative game server. The quiz package and join tickets are cloud-signed. Results upload through the authenticated Kyu-R API; no Redis commands are needed for LAN gameplay.</p>
      </div>
    </main>
  );
}

LanMultiplayerPage.layout = 'none';
