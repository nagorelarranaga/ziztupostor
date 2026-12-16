import { useState } from 'react'
import { LargeTitle } from '../../components/NavBar.jsx'
import SuspectList from '../../components/SuspectList.jsx'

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
        <div className="status-row">
          <span>Tu voto, {me.name}</span>
          <span>
            {round.voted.length} de {round.players.length} han votado
          </span>
        </div>
        <LargeTitle sub="Tu voto es secreto hasta el final.">
          ¿Quién es ziztupostor?
        </LargeTitle>
        <SuspectList
          players={round.players}
          me={me.index}
          photos={photos}
          busy={sending}
          onVote={async (j) => {
            setSending(true)
            navigator.vibrate?.(10)
            await onVote(j)
            setSending(false)
          }}
        />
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
