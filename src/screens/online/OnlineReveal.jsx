import { useState } from 'react'
import RoleCard from '../../components/RoleCard.jsx'
import { LargeTitle } from '../../components/NavBar.jsx'

export default function OnlineReveal({ state, online, onSeen, onForce }) {
  const { round, me } = state
  const [peeked, setPeeked] = useState(false)
  const done = round.seen.includes(me.pid)
  const missing = round.pids
    .map((pid, i) => ({ pid, name: round.players[i] }))
    .filter((p) => !round.seen.includes(p.pid))

  if (done) {
    return (
      <div className="screen center">
        <div className="label-top">sala {state.code}</div>
        <h2 className="vote-q">¡Lista!</h2>
        <p className="peek-sub">
          Esperando a {missing.length === 1 ? 'que lo vea' : 'que lo vean'}:{' '}
          {missing.map((p) => p.name).join(', ')}
        </p>
        <div className="chips">
          {missing.map((p) => (
            <span
              key={p.pid}
              className={`chip ${online.has(p.pid) ? '' : 'off'}`}
            >
              {p.name}
            </span>
          ))}
        </div>
        {me.isHost && (
          <button className="btn btn-ghost btn-block cta" onClick={onForce}>
            Empezar el debate ya
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="status-row">
        <span>Papel de {me.name}</span>
        <span>
          {round.impostorCount}{' '}
          {round.impostorCount === 1 ? 'ziztupostorra' : 'ziztupostors'}
        </span>
      </div>
      <LargeTitle sub="Mantén pulsada la tarjeta para verlo.">
        Tu papel
      </LargeTitle>
      <RoleCard look={round} role={me.role} onSeen={() => setPeeked(true)} />
      <button
        className="btn btn-primary btn-block cta"
        disabled={!peeked}
        onClick={onSeen}
      >
        Ya lo vi
      </button>
    </div>
  )
}
