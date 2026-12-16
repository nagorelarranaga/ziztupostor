import { useEffect, useRef, useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import NavBar, { LargeTitle, NavAction } from '../components/NavBar.jsx'

const R = 52
const C = 2 * Math.PI * R

// sync (modo multijugador): { startedAt, isHost, onRestart }. El tiempo se
// calcula a partir de la hora de inicio del servidor, igual en todos los móviles.
export default function Discuss({ round, onVote, sync = null, photos = {} }) {
  const order = round.players.map(
    (_, k) => (round.start + k) % round.players.length,
  )
  const total = round.cfg.timer
  const [localLeft, setLeft] = useState(total)
  const [run, setRun] = useState(total > 0)
  const [now, setNow] = useState(() => Date.now())
  const left = sync
    ? Math.max(0, total - Math.floor((now - (sync.startedAt ?? now)) / 1000))
    : localLeft
  const done = total > 0 && left <= 0
  const buzzed = useRef(false)

  useEffect(() => {
    if (sync || !run || done) return
    const id = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(id)
  }, [sync, run, localLeft, total, done])

  useEffect(() => {
    if (!sync || !total) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [sync, total])

  useEffect(() => {
    if (done && !buzzed.current) {
      buzzed.current = true
      navigator.vibrate?.([60, 80, 60])
    }
    if (!done) buzzed.current = false
  }, [done])

  const pct = total ? Math.max(0, left) / total : 0
  const mm = Math.floor(Math.max(0, left) / 60)
  const ss = String(Math.max(0, left) % 60).padStart(2, '0')

  const pauseBtn =
    total > 0 && !sync ? (
      done ? (
        <NavAction
          onClick={() => {
            setLeft(total)
            setRun(true)
          }}
        >
          Reiniciar
        </NavAction>
      ) : (
        <NavAction onClick={() => setRun(!run)}>
          {run ? 'Pausar' : 'Seguir'}
        </NavAction>
      )
    ) : total > 0 && sync?.isHost ? (
      <NavAction onClick={sync.onRestart}>Reiniciar</NavAction>
    ) : null

  return (
    <div className="screen">
      <NavBar right={pauseBtn} />
      <LargeTitle sub="Por turnos, cada una dice una palabra o pista. La ziztupostor finge que la conoce.">
        Ronda de pistas
      </LargeTitle>

      {total > 0 && (
        <div className={`timer ${done ? 'done' : ''}`}>
          <svg viewBox="0 0 120 120">
            <defs>
              <linearGradient id="ring-sand" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c8a684" />
                <stop offset="1" stopColor="#8a6f55" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r={R} className="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={R}
              className="ring-fg"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
            />
          </svg>
          <div className="timer-text">
            {done ? '¡YA!' : `${mm}:${ss}`}
            <small>{done ? 'a votar' : 'de debate'}</small>
          </div>
        </div>
      )}

      <div className="label">Orden</div>
      <div className="group">
        {order.map((idx, k) => (
          <div key={idx} className={`group-row ${k === 0 ? 'first' : ''}`}>
            <Avatar
              name={round.players[idx]}
              i={idx}
              img={photos[round.players[idx]]}
            />
            <span className="player-name">{round.players[idx]}</span>
            {k === 0 && <span className="row-tag">Empieza</span>}
          </div>
        ))}
      </div>

      {sync && !sync.isHost ? (
        <p className="peek-sub center-t cta">
          Cuando acabéis, la anfitriona abre la votación en los móviles.
        </p>
      ) : (
        <div className="cta">
          <button className="btn btn-accent btn-block" onClick={onVote}>
            {done ? '¡Tiempo! A votar' : 'Votar a ziztupostor'}
          </button>
        </div>
      )}
    </div>
  )
}
