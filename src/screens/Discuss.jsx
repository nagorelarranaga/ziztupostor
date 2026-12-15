import { useEffect, useRef, useState } from 'react'

const R = 52
const C = 2 * Math.PI * R

// sync (modo multijugador): { startedAt, isHost, onRestart }. El tiempo se
// calcula a partir de la hora de inicio del servidor, igual en todos los móviles.
export default function Discuss({ round, onVote, sync = null }) {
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

  return (
    <div className="screen center">
      <div className="label-top">ronda de pistas</div>
      <p className="rules">
        Por turnos, cada una dice <b>una palabra o pista</b> relacionada con la
        palabra secreta. La ziztupostor finge que la conoce.
      </p>

      <div className="turn-card card">
        <div className="turn-kicker">empieza</div>
        <div className="turn-name">{round.players[round.start]}</div>
        <div className="chips">
          {order.map((idx, k) => (
            <span key={idx} className={`chip ${k === 0 ? 'first' : ''}`}>
              {round.players[idx]}
            </span>
          ))}
        </div>
      </div>

      {total > 0 && (
        <div className={`timer ${done ? 'done' : ''}`}>
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={R} className="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={R}
              className="ring-fg"
              style={!done && round.g2 ? { stroke: round.g2 } : undefined}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
            />
          </svg>
          <div className="timer-text">{done ? '¡YA!' : `${mm}:${ss}`}</div>
        </div>
      )}

      {total > 0 && sync && sync.isHost && (
        <div className="timer-btns">
          <button className="btn btn-ghost" onClick={sync.onRestart}>
            Reiniciar
          </button>
        </div>
      )}

      {total > 0 && !sync && (
        <div className="timer-btns">
          {done ? (
            <button
              className="btn btn-ghost"
              onClick={() => {
                setLeft(total)
                setRun(true)
              }}
            >
              Reiniciar
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => setRun(!run)}>
              {run ? 'Pausar' : 'Seguir'}
            </button>
          )}
        </div>
      )}

      {sync && !sync.isHost ? (
        <p className="peek-sub cta">
          Cuando acabéis, la anfitriona abre la votación en los móviles.
        </p>
      ) : (
        <button className="btn btn-accent btn-block cta" onClick={onVote}>
          {done ? '¡Tiempo! A votar' : 'Votar a ziztupostor'}
        </button>
      )}
    </div>
  )
}
