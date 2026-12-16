import { useState } from 'react'
import Avatar from './Avatar.jsx'
import { CheckIcon } from './Icons.jsx'

// Lista para votar: primero eliges, luego confirmas (sin votos por error)
export default function SuspectList({
  players,
  me,
  photos = {},
  onVote,
  busy = false,
}) {
  const [pick, setPick] = useState(null)
  return (
    <>
      <div className="group suspects" role="radiogroup">
        {players.map((p, j) =>
          j === me ? null : (
            <button
              key={p}
              role="radio"
              aria-checked={pick === j}
              className={`group-row suspect ${pick === j ? 'on' : ''}`}
              disabled={busy}
              onClick={() => {
                setPick(j)
                navigator.vibrate?.(10)
              }}
            >
              <Avatar name={p} i={j} img={photos[p]} />
              <span className="player-name">{p}</span>
              <span className="radio">{pick === j && <CheckIcon />}</span>
            </button>
          ),
        )}
      </div>
      <p className="foot-note">Tú no sales en la lista.</p>
      <div className="cta">
        <button
          className="btn btn-primary btn-block"
          disabled={pick == null || busy}
          onClick={() => onVote(pick)}
        >
          {pick == null ? 'Elige a una' : `Votar a ${players[pick]}`}
        </button>
      </div>
    </>
  )
}
