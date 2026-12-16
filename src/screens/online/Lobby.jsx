import { useState } from 'react'
import Avatar from '../../components/Avatar.jsx'
import GroupPhoto from '../../components/GroupPhoto.jsx'
import { ShareIcon } from '../../components/Icons.jsx'
import NavBar, { LargeTitle } from '../../components/NavBar.jsx'
import LockCard from '../../components/LockCard.jsx'
import PackGrid from '../../components/PackGrid.jsx'
import RoundOptions from '../../components/RoundOptions.jsx'
import { packStyle } from '../../components/packStyle.js'

export default function Lobby({
  state,
  online,
  photos = {},
  groupImg = null,
  packs,
  locked,
  onUnlock,
  cfg,
  setCfg,
  onStart,
  onKick,
  onLeave,
}) {
  const isHost = state.me.isHost
  const [copied, setCopied] = useState(false)
  const [photoErr, setPhotoErr] = useState(false)

  async function share() {
    const url = `${location.origin}${location.pathname}?sala=${state.code}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Ziztupostor',
          text: `Sala ${state.code}`,
          url,
        })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // compartir cancelado
    }
  }
  const here = state.players.filter(
    (p) => online.has(p.pid) || p.pid === state.me.pid,
  )
  const maxImpostors = Math.max(1, here.length - 2)
  const imp = Math.min(cfg.impostors, maxImpostors)
  const ready = here.length >= 3
  const pack = packs.find((p) => p.id === cfg.packId) ?? packs[0]

  const guestImp = Math.min(state.settings?.impostors || 1, maxImpostors)
  // Marcador de la sala: todas las que están, aunque tengan 0 puntos
  const standings = state.players
    .map((p) => [p.name, state.scores?.[p.name] || 0])
    .sort((a, b) => b[1] - a[1])
  const scoreboard = standings.length > 0 && (
    <>
      <div className="label">Marcador</div>
      <div className="group">
        {standings.map(([n, pts], k) => (
          <div key={n} className="group-row score-row">
            <span className="score-pos">{k + 1}</span>
            <span className="score-name">{n}</span>
            <span className="score-pts">{pts}</span>
          </div>
        ))}
      </div>
    </>
  )

  return (
    <div className="screen">
      <NavBar />
      <LargeTitle>
        {groupImg && !locked && isHost
          ? 'Sala del grupo'
          : isHost
            ? 'Tu sala'
            : 'Sala'}
      </LargeTitle>

      <div className="code-card">
        <span className="code-text">
          <span className="code-kicker">Código de la sala</span>
          <span className="code-value">{state.code}</span>
        </span>
        <button className="code-share" onClick={share}>
          <ShareIcon />
          {copied ? 'Copiado' : 'Compartir'}
        </button>
      </div>

      {isHost && !locked && groupImg && !photoErr && (
        <GroupPhoto
          src={groupImg}
          label="Código del grupo puesto"
          onError={() => setPhotoErr(true)}
        />
      )}
      {isHost && locked && <LockCard onUnlock={onUnlock} />}

      <div className="label">
        <span>En la sala</span>
        <span>{here.length}</span>
      </div>
      <div className="group">
        {state.players.map((p, i) => {
          const on = online.has(p.pid) || p.pid === state.me.pid
          return (
            <div
              className={`group-row player-row ${on ? '' : 'off'}`}
              key={p.pid}
            >
              <Avatar name={p.name} i={i} img={photos[p.name]} />
              <span className="player-name">
                {p.name}
                {p.pid === state.hostPid && (
                  <span className="host-tag">anfitriona</span>
                )}
                {p.pid === state.me.pid && (
                  <span className="host-tag me">tú</span>
                )}
              </span>
              <span
                className={`dot ${on ? 'on' : ''}`}
                title={on ? 'conectada' : 'desconectada'}
              />
              {isHost && p.pid !== state.me.pid && (
                <button
                  className="mini-x"
                  aria-label={`Echar a ${p.name}`}
                  onClick={() => onKick(p.pid)}
                >
                  ×
                </button>
              )}
            </div>
          )
        })}
      </div>
      {state.players.length < 3 && (
        <p className="foot-note">
          Mínimo 3 ziztuz. Que metan el código de arriba.
        </p>
      )}

      {isHost ? (
        <>
          <div className="label">Bloques</div>
          <PackGrid
            packs={packs}
            packId={pack?.id}
            onPick={(packId) => setCfg({ ...cfg, packId })}
          />
          <div className="label">Partida</div>
          <RoundOptions
            impostors={imp}
            maxImpostors={maxImpostors}
            setImpostors={(impostors) => setCfg({ ...cfg, impostors })}
            playerCount={here.length}
            hint={cfg.hint}
            setHint={(hint) => setCfg({ ...cfg, hint })}
            timer={cfg.timer}
            setTimer={(timer) => setCfg({ ...cfg, timer })}
          />
          {scoreboard}
          <div className="cta">
            <button
              className="btn btn-accent btn-block"
              disabled={!ready}
              onClick={onStart}
            >
              {ready ? 'Empezar partida' : 'Esperando a más ziztuz…'}
            </button>
            <button className="btn btn-plain btn-block" onClick={onLeave}>
              Cerrar sala
            </button>
          </div>
        </>
      ) : (
        <>
          {state.settings?.packName && (
            <>
              <div className="label">Bloques</div>
              <div className="packs">
                <div
                  className="pack on"
                  style={packStyle({
                    img: state.settings.packImg,
                    g1: state.settings.g1 || '#c8a684',
                    g2: state.settings.g2 || '#8a6f55',
                  })}
                >
                  <span className="pack-name">
                    {state.settings.packFlag && (
                      <span className="pack-flag">
                        {state.settings.packFlag}
                      </span>
                    )}
                    {state.settings.packName}
                  </span>
                  {state.settings.words > 0 && (
                    <span className="pack-count">
                      {state.settings.words}{' '}
                      {state.settings.words === 1 ? 'palabra' : 'palabras'}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
          {state.settings && (
            <>
              <div className="label">Partida</div>
              <RoundOptions
                readOnly
                impostors={guestImp}
                maxImpostors={maxImpostors}
                playerCount={here.length}
                hint={!!state.settings.hint}
                timer={state.settings.timer ?? 0}
              />
            </>
          )}
          {scoreboard}
          <p className="peek-sub center-t">
            Esperando a que la anfitriona empiece la partida…
          </p>
          <div className="cta">
            <button className="btn btn-plain btn-block" onClick={onLeave}>
              Salir de la sala
            </button>
          </div>
        </>
      )}
    </div>
  )
}
