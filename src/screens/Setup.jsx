import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import LockCard from '../components/LockCard.jsx'
import PackGrid from '../components/PackGrid.jsx'
import RoundOptions from '../components/RoundOptions.jsx'

export default function Setup({
  players,
  setPlayers,
  defaultPlayers = [],
  packs,
  photos = {},
  groupImg = null,
  locked = false,
  onUnlock,
  onStart,
  onEditor,
  onScores,
  onOnline = null,
}) {
  const [name, setName] = useState('')
  const [impostors, setImpostors] = useState(1)
  const [packId, setPackId] = useState(packs[0]?.id)
  const [hint, setHint] = useState(true)
  const [timer, setTimer] = useState(120)
  const [groupImgErr, setGroupImgErr] = useState(false)

  const maxImpostors = Math.max(1, players.length - 2)
  const imp = Math.min(impostors, maxImpostors)
  const ready = players.length >= 3
  const pack = packs.find((p) => p.id === packId) ?? packs[0]

  function addPlayer() {
    const n = name.trim().slice(0, 14)
    if (!n || players.includes(n)) return
    setPlayers([...players, n])
    setName('')
  }

  return (
    <div className="screen">
      <header className="hero">
        <h1 className="hero-title">
          ZIZTU<span>POSTOR</span>
        </h1>
      </header>

      {groupImg && !groupImgErr && (
        <div className="group-photo-wrap">
          <img
            className="group-photo"
            src={groupImg}
            alt="ziztubizian"
            onError={() => setGroupImgErr(true)}
          />
          <img className="bolt bolt-tr" src="rayo.png" alt="" />
          <img className="bolt bolt-bl" src="rayo.png" alt="" />
        </div>
      )}

      {locked && <LockCard onUnlock={onUnlock} />}

      <div className="label">Ziztuz · {players.length}</div>
      <div className="card plist">
        {players.map((p, i) => (
          <div className="player-row" key={p}>
            <Avatar name={p} i={i} img={photos[p]} />
            <span className="player-name">{p}</span>
            <button
              className="mini-x"
              aria-label={`Quitar a ${p}`}
              onClick={() => setPlayers(players.filter((x) => x !== p))}
            >
              ×
            </button>
          </div>
        ))}
        <div className="addrow">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
            placeholder="Añadir ziztu"
            maxLength={14}
            enterKeyHint="done"
          />
          <button
            className="addbtn"
            onClick={addPlayer}
            disabled={!name.trim()}
            aria-label="Añadir"
          >
            +
          </button>
        </div>
        {players.length === 0 && (
          <p className="empty">
            Mínimo 3 ziztuz. Se juega pasando un solo móvil (o cada una con el
            suyo, abajo).
          </p>
        )}
        {!locked && defaultPlayers.some((n) => !players.includes(n)) && (
          <button
            className="linkish"
            onClick={() =>
              setPlayers([
                ...players,
                ...defaultPlayers.filter((n) => !players.includes(n)),
              ])
            }
          >
            Restaurar ziztuz de la cuadrilla ↺
          </button>
        )}
      </div>

      <div className="label">Bloques</div>
      <PackGrid
        packs={packs}
        packId={pack?.id}
        onPick={setPackId}
        onEditor={onEditor}
      />

      <div className="label">Partida</div>
      <RoundOptions
        impostors={imp}
        maxImpostors={maxImpostors}
        setImpostors={setImpostors}
        playerCount={players.length}
        hint={hint}
        setHint={setHint}
        timer={timer}
        setTimer={setTimer}
      />

      <div className="cta">
        <button
          className="btn btn-accent btn-block"
          disabled={!ready}
          onClick={() =>
            onStart({ players, impostors: imp, packId: pack.id, hint, timer })
          }
        >
          {ready ? 'Empezar partida' : 'Añade al menos 3 ziztuz'}
        </button>
        {onOnline && (
          <button className="btn btn-primary btn-block" onClick={onOnline}>
            Jugar cada una con su móvil 📱
          </button>
        )}
        <button className="btn btn-ghost btn-block" onClick={onScores}>
          Marcador de ziztupostor
        </button>
      </div>
    </div>
  )
}
