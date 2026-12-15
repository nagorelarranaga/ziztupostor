import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import RoleCard from '../components/RoleCard.jsx'

export default function Reveal({ round, photos = {}, onDone }) {
  const [i, setI] = useState(0)
  const [stage, setStage] = useState('pass') // 'pass' | 'peek'
  const [seen, setSeen] = useState(false)

  const name = round.players[i]
  const impostor = round.impostors.includes(i)
  const last = i === round.players.length - 1
  const role = impostor
    ? {
        impostor: true,
        hintText: round.impostorHint
          ? round.hint
            ? `Pista: ${round.hint}`
            : `Categoría: ${round.packCat || round.category}`
          : null,
      }
    : { impostor: false, word: round.word }

  function next() {
    if (last) return onDone()
    setI(i + 1)
    setStage('pass')
    setSeen(false)
  }

  if (stage === 'pass') {
    return (
      <div className="screen center">
        <div className="pass-kicker">
          ziztu {i + 1} de {round.players.length} · pasa el móvil a
        </div>
        <div className="pass-name">
          <Avatar name={name} i={i} img={photos[name]} big />
          {name}
        </div>
        <p className="peek-sub">Solo {name} puede mirar su papel.</p>
        <button
          className="btn btn-primary btn-block cta"
          onClick={() => setStage('peek')}
        >
          Soy {name}
        </button>
      </div>
    )
  }

  return (
    <div className="screen center">
      <RoleCard key={i} look={round} role={role} onSeen={() => setSeen(true)} />
      <button
        className="btn btn-primary btn-block cta"
        disabled={!seen}
        onClick={next}
      >
        {last ? 'Empezar el debate' : 'Ya lo vi · siguiente ziztu'}
      </button>
    </div>
  )
}
