import { useState } from 'react'
import Avatar from '../../components/Avatar.jsx'

export default function OnlineVote({
  state,
  online,
  photos = {},
  onVote,
  onClose,
}) {
  const { round, me } = state
  const [sending, setSending] = useState(false)
  const voted = new Set(round.voted)
  const missing = round.players.filter((_, i) => !voted.has(i))

  if (me.vote == null) {
    return (
      <div className="screen">
        <div className="label-top">tu voto, {me.name}</div>
        <img className="bolt bolt-q" src="rayo.png" alt="" />
        <h2 className="vote-q">¿Quién es ziztupostor?</h2>
        <div className="suspects">
          {round.players.map((p, j) =>
            j === me.index ? null : (
              <button
                key={p}
                className="suspect"
                disabled={sending}
                onClick={async () => {
                  setSending(true)
                  navigator.vibrate?.(10)
                  await onVote(j)
                  setSending(false)
                }}
              >
                <Avatar name={p} i={j} img={photos[p]} />
                {p}
              </button>
            ),
          )}
        </div>
        <p className="peek-sub center-t">Tu voto es secreto hasta el final.</p>
      </div>
    )
  }

  return (
    <div className="screen center">
      <div className="label-top">votación</div>
      <h2 className="vote-q">Voto enviado</h2>
      <p className="peek-sub">
        Has votado a <b>{round.players[me.vote]}</b>. Faltan {missing.length}:
      </p>
      <div className="chips">
        {missing.map((n) => (
          <span
            key={n}
            className={`chip ${online.has(round.pids[round.players.indexOf(n)]) ? '' : 'off'}`}
          >
            {n}
          </span>
        ))}
      </div>
      {me.isHost && missing.length > 0 && (
        <button className="btn btn-ghost btn-block cta" onClick={onClose}>
          Cerrar votación sin {missing.length === 1 ? 'ese voto' : 'esos votos'}
        </button>
      )}
    </div>
  )
}
