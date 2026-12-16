import { useCallback, useEffect, useRef, useState } from 'react'
import { normItem } from '../../data/packs.js'
import { clearSession, loadSession, saveSession } from '../../online/session.js'
import { ERRORS, kickedMessage, useRoom } from '../../online/useRoom.js'
import Discuss from '../Discuss.jsx'
import Results from '../Results.jsx'
import Join from './Join.jsx'
import Lobby from './Lobby.jsx'
import OnlineReveal from './OnlineReveal.jsx'
import OnlineVote from './OnlineVote.jsx'

const normName = (n) =>
  n
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

// Modo multijugador: cada ziztu en su móvil, todas en la misma sala.
export default function Online({
  packs,
  photos,
  groupImg = null,
  locked,
  onUnlock,
  usedWords,
  initialCode,
  onLook,
  onExit,
}) {
  const [session, setSession] = useState(() => {
    const s = loadSession()
    // Pestaña nueva con una sala guardada: se ofrece volver, no se entra sola
    // (salvo que el enlace sea de esa misma sala)
    return s && (s.fromTab || s.code === initialCode) ? s : null
  })
  const [notice, setNotice] = useState(null)

  const kicked = useCallback((why, by) => {
    clearSession()
    setSession(null)
    setNotice(why === 'echada' ? kickedMessage(by) : ERRORS[why] || null)
  }, [])

  if (!session) {
    return (
      <Join
        locked={locked}
        onUnlock={onUnlock}
        initialCode={initialCode}
        notice={notice}
        onJoined={(s) => {
          saveSession(s)
          setNotice(null)
          setSession({ ...s, fromTab: true })
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <Room
      key={session.code + session.token}
      session={session}
      packs={packs}
      photos={photos}
      groupImg={groupImg}
      locked={locked}
      onUnlock={onUnlock}
      usedWords={usedWords}
      onLook={onLook}
      onKicked={kicked}
      onLeft={() => {
        clearSession()
        setSession(null)
        onLook(null)
      }}
    />
  )
}

function Room({
  session,
  packs,
  photos,
  groupImg = null,
  locked,
  onUnlock,
  usedWords,
  onLook,
  onKicked,
  onLeft,
}) {
  const room = useRoom(session, onKicked)
  const { state, act, online } = room
  // Ajustes de la anfitriona (se reutilizan en "Otra ronda")
  const [cfg, setCfg] = useState({
    packId: packs[0]?.id,
    impostors: 1,
    hint: true,
    timer: 120,
  })
  const lastWord = useRef(null)

  const phase = state?.phase
  const round = state?.round
  const me = state?.me
  const isHost = !!me?.isHost

  // Fondo con los colores del bloque, como en el modo de un móvil
  useEffect(() => {
    onLook(round && phase !== 'lobby' ? round : null)
  }, [round, phase, onLook])

  // La anfitriona apunta las palabras ya jugadas para no repetirlas
  useEffect(() => {
    if (isHost && phase === 'results' && round?.word) {
      usedWords.current.add(round.word)
      lastWord.current = round.word
    }
  }, [isHost, phase, round, usedWords])

  // La anfitriona cuenta a las demás qué bloque y ajustes ha elegido
  const pack = packs.find((p) => p.id === cfg.packId) ?? packs[0]
  const settingsKey = JSON.stringify([cfg, pack?.id, pack?.words.length])
  useEffect(() => {
    if (!isHost || phase !== 'lobby' || !pack) return
    act('settings', {
      ...cfg,
      packName: pack.name,
      packImg: pack.img,
      packFlag: pack.flag,
      g1: pack.g1,
      g2: pack.g2,
      words: pack.words.length,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, phase, settingsKey, act])

  // La anfitriona (que ha metido el código) comparte las fotos de perfil de
  // las que están en la sala, para que todas las vean. Solo viajan a la sala.
  // Se compara el nombre sin mayúsculas ni tildes ("laia" = "Laia")
  const roomPhotos = {}
  if (state) {
    const byNorm = Object.fromEntries(
      Object.entries(photos).map(([n, img]) => [normName(n), img]),
    )
    state.players.forEach((p) => {
      const img = byNorm[normName(p.name)]
      if (img) roomPhotos[p.name] = img
    })
  }
  const photosKey = state
    ? state.players
        .filter(
          (p) =>
            roomPhotos[p.name] && state.photos?.[p.name] !== roomPhotos[p.name],
        )
        .map((p) => p.name)
        .join('|')
    : ''
  useEffect(() => {
    if (!isHost || !photosKey) return
    act('photos', { photos: roomPhotos })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, photosKey, act])
  const allPhotos = { ...(state?.photos || {}), ...photos, ...roomPhotos }

  async function start() {
    const all = pack.words.map(normItem)
    let pool = all.filter((x) => !usedWords.current.has(x.w))
    if (!pool.length) {
      all.forEach((x) => usedWords.current.delete(x.w))
      pool = all.length > 1 ? all.filter((x) => x.w !== lastWord.current) : all
    }
    await act('start', {
      cfg: { impostors: cfg.impostors, hint: cfg.hint, timer: cfg.timer },
      pack: {
        name: pack.name,
        img: pack.img,
        flag: pack.flag,
        g1: pack.g1,
        g2: pack.g2,
      },
      pool,
    })
  }

  // La anfitriona cierra la sala para todas; las demás solo se van ellas
  async function leave() {
    await act(isHost ? 'close' : 'leave')
    onLeft()
  }

  if (!state) {
    return (
      <div className="screen center">
        <div className="room-code small">{session.code}</div>
        <p className="peek-sub">
          {room.error ? ERRORS[room.error] : 'Entrando en la sala…'}
        </p>
        <button className="btn btn-ghost btn-block cta" onClick={onLeft}>
          Salir
        </button>
      </div>
    )
  }

  const onlineSet = new Set(online)
  const inRound = me.index >= 0
  const banner = (
    <>
      {!room.connected && <div className="net-banner">Reconectando…</div>}
      {room.error && room.error !== 'red' && (
        <div className="net-banner" onClick={room.clearError}>
          {ERRORS[room.error] || room.error}
        </div>
      )}
      {!state.players.some(
        (p) => p.pid === state.hostPid && onlineSet.has(p.pid),
      ) &&
        !isHost &&
        state.players.length > 0 && (
          <button className="net-banner" onClick={() => act('claimHost')}>
            La anfitriona se ha desconectado · tocar para coger el mando
          </button>
        )}
    </>
  )

  if (phase === 'lobby') {
    return (
      <>
        {banner}
        <Lobby
          state={state}
          online={onlineSet}
          photos={allPhotos}
          groupImg={groupImg}
          packs={packs}
          locked={locked}
          onUnlock={onUnlock}
          cfg={cfg}
          setCfg={setCfg}
          onStart={start}
          onKick={(pid) => act('kick', { pid })}
          onLeave={leave}
        />
      </>
    )
  }

  if (!inRound && phase !== 'results') {
    return (
      <div className="screen center">
        {banner}
        <div className="label-top">sala {state.code}</div>
        <h2 className="vote-q">Partida en curso</h2>
        <p className="peek-sub">
          Entras en la siguiente ronda. Mientras, a disfrutar del drama.
        </p>
        {isHost && (
          <button
            className="btn btn-primary btn-block"
            onClick={() => act('lobby')}
          >
            Cortar la ronda y volver a la sala
          </button>
        )}
        <button className="btn btn-ghost btn-block cta" onClick={leave}>
          {isHost ? 'Cerrar sala' : 'Salir de la sala'}
        </button>
      </div>
    )
  }

  if (phase === 'reveal') {
    return (
      <>
        {banner}
        <OnlineReveal
          state={state}
          online={onlineSet}
          onSeen={() => act('seen')}
          onForce={() => act('discuss')}
        />
      </>
    )
  }

  if (phase === 'discuss') {
    return (
      <>
        {banner}
        <Discuss
          key={round.discussStartedAt}
          round={round}
          photos={allPhotos}
          onVote={() => act('openVote')}
          sync={{
            startedAt: room.toLocal(round.discussStartedAt),
            isHost,
            onRestart: () => act('restartTimer'),
          }}
        />
      </>
    )
  }

  if (phase === 'vote') {
    return (
      <>
        {banner}
        <OnlineVote
          state={state}
          online={onlineSet}
          photos={allPhotos}
          onVote={(suspect) => act('vote', { suspect })}
          onClose={() => act('closeVote')}
        />
      </>
    )
  }

  if (phase === 'results') {
    return (
      <>
        {banner}
        <Results
          round={round}
          photos={allPhotos}
          scores={Object.fromEntries(
            Object.entries(state.scores || {}).filter(([n]) =>
              state.players.some((p) => p.name === n),
            ),
          )}
          onRematch={isHost ? start : null}
          onSetup={isHost ? () => act('lobby') : null}
          setupLabel="Volver a la sala"
        />
      </>
    )
  }

  return null
}
