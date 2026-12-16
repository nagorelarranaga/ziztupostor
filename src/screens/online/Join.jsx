import { useState } from 'react'
import { lastName, loadSession } from '../../online/session.js'
import { createRoom, ERRORS, joinRoom } from '../../online/useRoom.js'

// Crear sala o unirse con el código (o desde el enlace: ?sala=CODIGO)
export default function Join({ initialCode = '', notice, onJoined, onExit }) {
  const [name, setName] = useState(lastName)
  const [code, setCode] = useState(initialCode || '')
  const [codeMode, setCodeMode] = useState('auto') // 'auto' | 'mine'
  const [myCode, setMyCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(notice)
  const saved = loadSession()

  async function run(fn) {
    if (busy) return
    setBusy(true)
    setError(null)
    const res = await fn()
    setBusy(false)
    if (res?.error) setError(ERRORS[res.error] || 'Algo ha fallado')
    else if (res?.code)
      onJoined({ code: res.code, token: res.token, name: name.trim() })
  }

  const n = name.trim()
  const c = code.trim().toUpperCase()

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={onExit} aria-label="Volver">
          ‹
        </button>
        <div className="topbar-title">Cada una con su móvil</div>
      </div>

      {saved && !initialCode && (
        <div className="card">
          <div className="row-title">Tienes una sala abierta</div>
          <div className="row-sub">
            Sala {saved.code} · como {saved.name}
          </div>
          <button
            className="btn btn-primary btn-block"
            disabled={busy}
            onClick={() =>
              run(() => joinRoom(saved.code, saved.name, saved.token))
            }
          >
            Volver a la sala {saved.code}
          </button>
        </div>
      )}

      <div className="label">Tu nombre</div>
      <div className="card">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Cómo te llamas"
          maxLength={14}
          autoComplete="off"
          enterKeyHint="done"
        />
      </div>

      <div className="label">Unirme a una sala</div>
      <div className="card">
        <input
          className="field code-field"
          value={code}
          onChange={(e) =>
            setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
          }
          onKeyDown={(e) =>
            e.key === 'Enter' && n && c && run(() => joinRoom(c, n))
          }
          placeholder="CÓDIGO"
          maxLength={6}
          autoComplete="off"
          autoCapitalize="characters"
          enterKeyHint="go"
        />
        <button
          className="btn btn-primary btn-block"
          disabled={busy || !n || c.length < 4}
          onClick={() => run(() => joinRoom(c, n))}
        >
          {n ? 'Entrar' : 'Escribe tu nombre'}
        </button>
      </div>

      {error && <div className="lock-note error">{error}</div>}

      <div className="label">Crear una sala</div>
      <div className="card">
        <div className="row-title">Código de la sala</div>
        <div className="optrow">
          <button
            className={`pill ${codeMode === 'auto' ? 'on' : ''}`}
            onClick={() => setCodeMode('auto')}
          >
            Automático
          </button>
          <button
            className={`pill ${codeMode === 'mine' ? 'on' : ''}`}
            onClick={() => setCodeMode('mine')}
          >
            Lo elijo yo
          </button>
        </div>
        {codeMode === 'mine' && (
          <input
            className="field code-field mycode-field"
            value={myCode}
            onChange={(e) =>
              setMyCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
            }
            placeholder="TU CÓDIGO"
            maxLength={6}
            autoComplete="off"
            autoCapitalize="characters"
          />
        )}
        {codeMode === 'mine' && (
          <p className="row-sub">De 4 a 6 letras o números.</p>
        )}
      </div>

      <div className="cta">
        <button
          className="btn btn-accent btn-block"
          disabled={busy || !n || (codeMode === 'mine' && myCode.length < 4)}
          onClick={() =>
            run(() =>
              codeMode === 'mine'
                ? createRoom(n, myCode, saved?.token ?? null)
                : createRoom(n),
            )
          }
        >
          Crear sala nueva
        </button>
        <p className="peek-sub center-t">
          Quien crea la sala elige el bloque y manda en la partida. Las demás
          solo necesitan el código.
        </p>
      </div>
    </div>
  )
}
