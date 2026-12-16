import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import LockCard from '../components/LockCard.jsx'
import PackGrid from '../components/PackGrid.jsx'
import RoundOptions from '../components/RoundOptions.jsx'
import GroupPhoto from '../components/GroupPhoto.jsx'
import NavBar, { LargeTitle, NavAction } from '../components/NavBar.jsx'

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
  onBack = null,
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
      <NavBar
        onBack={onBack}
        right={<NavAction onClick={onScores}>Marcador</NavAction>}
      />
      <LargeTitle sub="Pasaos el móvil. Mínimo 3 ziztuz.">
        Un único móvil
      </LargeTitle>

      {groupImg && !groupImgErr && (
        <GroupPhoto
          src={groupImg}
          label="Grupo desbloqueado"
          onError={() => setGroupImgErr(true)}
        />
      )}

      {locked && <LockCard onUnlock={onUnlock} />}

      <div className="label">
        <span>Ziztuz</span>
        <span>{players.length}</span>
      </div>
      <div className="group">
        {players.map((p, i) => (
          <div className="group-row player-row" key={p}>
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
        <div className="group-row addrow">
          <span className="add-circle">+</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
            placeholder="Añadir ziztu"
            maxLength={14}
            enterKeyHint="done"
          />
          <button
            className="add-text"
            onClick={addPlayer}
            disabled={!name.trim()}
          >
            Añadir
          </button>
        </div>
        {!locked && defaultPlayers.some((n) => !players.includes(n)) && (
          <button
            className="group-row linkish"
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
      {players.length < 3 && (
        <p className="foot-note">
          Mínimo 3 ziztuz. Se juega pasando un solo móvil.
        </p>
      )}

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
      </div>
    </div>
  )
}
