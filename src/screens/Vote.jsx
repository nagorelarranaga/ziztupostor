import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Progress from '../components/Progress.jsx'
import { LargeTitle } from '../components/NavBar.jsx'
import SuspectList from '../components/SuspectList.jsx'

export default function Vote({ round, photos = {}, onDone }) {
  const [i, setI] = useState(0)
  const [stage, setStage] = useState('pass')
  const [votes, setVotes] = useState({})

  const name = round.players[i]
  const last = i === round.players.length - 1

  function choose(suspect) {
    const v = { ...votes, [i]: suspect }
    setVotes(v)
    navigator.vibrate?.(10)
    if (last) return onDone(v)
    setI(i + 1)
    setStage('pass')
  }

  if (stage === 'pass') {
    return (
      <div className="screen">
        <div className="status-row">
          <span>
            Votación {i + 1} de {round.players.length}
          </span>
          <Progress i={i} n={round.players.length} />
        </div>
        <div className="pass-body">
          <div className="pass-kicker">Pasa el móvil a</div>
          <div className="pass-name">
            <Avatar name={name} i={i} img={photos[name]} big />
            {name}
          </div>
          <p className="peek-sub">Vota en secreto. Sin soplar.</p>
        </div>
        <button
          className="btn btn-primary btn-block cta"
          onClick={() => setStage('choose')}
        >
          Soy {name}
        </button>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="status-row">
        <span>Voto de {name}</span>
        <span>
          {i + 1} de {round.players.length}
        </span>
      </div>
      <LargeTitle sub="Tu voto es secreto hasta el final.">
        ¿Quién es ziztupostor?
      </LargeTitle>
      <SuspectList
        key={i}
        players={round.players}
        me={i}
        photos={photos}
        onVote={choose}
      />
    </div>
  )
}
