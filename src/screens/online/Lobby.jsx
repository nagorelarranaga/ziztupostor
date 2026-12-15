import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import Avatar from '../../components/Avatar.jsx'
import LockCard from '../../components/LockCard.jsx'
import PackGrid from '../../components/PackGrid.jsx'
import RoundOptions from '../../components/RoundOptions.jsx'

function joinUrl(code) {
  return `${location.origin}${location.pathname}?sala=${code}`
}

export default function Lobby({
  state,
  online,
  photos = {},
  packs,
  locked,
  onUnlock,
  cfg,
  setCfg,
  onStart,
  onKick,
  onLeave,
}) {
  const [qr, setQr] = useState(null)
  const [copied, setCopied] = useState(false)
  const isHost = state.me.isHost
  const url = joinUrl(state.code)
  const here = state.players.filter(
    (p) => online.has(p.pid) || p.pid === state.me.pid,
  )
  const maxImpostors = Math.max(1, here.length - 2)
  const imp = Math.min(cfg.impostors, maxImpostors)
  const ready = here.length >= 3
  const pack = packs.find((p) => p.id === cfg.packId) ?? packs[0]

  useEffect(() => {
    QRCode.toDataURL(url, {
      margin: 1,
      width: 360,
      color: { dark: '#1c1c1e', light: '#fdfcfa' },
    })
      .then(setQr)
      .catch(() => setQr(null))
  }, [url])

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'ZIZTUPOSTOR', url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }
    } catch {
      /* cancelado */
    }
  }

  return (
    <div className="screen">
      <div className="label-top">sala</div>
      <div className="room-code">{state.code}</div>
      {qr && (
        <img
          className="room-qr"
          src={qr}
          alt={`QR para entrar en la sala ${state.code}`}
        />
      )}
      <div className="center-t">
        <button className="linkish" onClick={share}>
          {copied ? 'Enlace copiado ✓' : 'Compartir enlace'}
        </button>
      </div>

      <div className="label">Ziztuz · {here.length}</div>
      <div className="card plist">
        {state.players.map((p, i) => {
          const on = online.has(p.pid) || p.pid === state.me.pid
          return (
            <div className={`player-row ${on ? '' : 'off'}`} key={p.pid}>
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
        {state.players.length < 3 && (
          <p className="empty">
            Mínimo 3 ziztuz. Que escaneen el QR o metan el código.
          </p>
        )}
      </div>

      {isHost ? (
        <>
          {locked && <LockCard onUnlock={onUnlock} />}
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
          <div className="cta">
            <button
              className="btn btn-accent btn-block"
              disabled={!ready}
              onClick={onStart}
            >
              {ready ? 'Empezar partida' : 'Esperando a más ziztuz…'}
            </button>
            <button className="btn btn-ghost btn-block" onClick={onLeave}>
              Cerrar sala
            </button>
          </div>
        </>
      ) : (
        <>
          {state.settings?.packName && (
            <div className="card">
              <div className="row-sub">bloque elegido</div>
              <div className="row-title">{state.settings.packName}</div>
            </div>
          )}
          <p className="peek-sub center-t">
            Esperando a que la anfitriona empiece la partida…
          </p>
          <div className="cta">
            <button className="btn btn-ghost btn-block" onClick={onLeave}>
              Salir de la sala
            </button>
          </div>
        </>
      )}
    </div>
  )
}
