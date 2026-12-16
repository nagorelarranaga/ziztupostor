import { useState } from 'react'
import Avatar from '../../components/Avatar.jsx'
import LockCard from '../../components/LockCard.jsx'
import NavBar, { LargeTitle } from '../../components/NavBar.jsx'
import { lastName, loadSession } from '../../online/session.js'
import { createRoom, ERRORS, joinRoom } from '../../online/useRoom.js'

// Crear sala o unirse con el código (o desde el enlace: ?sala=CODIGO)
export default function Join({
  initialCode = '',
  notice,
  locked = false,
  onUnlock,
  onJoined,
  onExit,
}) {
  const [name, setName] = useState(lastName)
  const [code, setCode] = useState(initialCode || '')
  const [mode, setMode] = useState('join') // 'join' | 'create'
  const [codeMode, setCodeMode] = useState('auto') // 'auto' | 'mine'
  const [myCode, setMyCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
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
  const canJoin = !!n && c.length >= 4
  const canCreate = !!n && (codeMode === 'auto' || myCode.length >= 4)

  function submit() {
    if (mode === 'join') return run(() => joinRoom(c, n))
    return run(() =>
      codeMode === 'mine'
        ? createRoom(n, myCode, saved?.token ?? null)
        : createRoom(n),
    )
  }

  return (
    <div className="screen">
      <NavBar onBack={onExit} />
      <LargeTitle sub="Cada una con su móvil.">Multijugador</LargeTitle>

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

      {notice && <div className="notice-card">{notice}</div>}

      <div className="segmented big" role="tablist">
        <button
          role="tab"
          aria-selected={mode === 'join'}
          className={mode === 'join' ? 'on' : ''}
          onClick={() => setMode('join')}
        >
          Unirme a una sala
        </button>
        <button
          role="tab"
          aria-selected={mode === 'create'}
          className={mode === 'create' ? 'on' : ''}
          onClick={() => setMode('create')}
        >
          Crear sala
        </button>
      </div>

      {mode === 'create' && locked && onUnlock && (
        <LockCard onUnlock={onUnlock} />
      )}

      <div className="label">Tu nombre</div>
      <div className="group">
        <div className="group-row">
          {n ? (
            <Avatar name={n} i={0} />
          ) : (
            <span className="add-circle">?</span>
          )}
          <input
            className="field field-flush"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Cómo te llamas"
            maxLength={14}
            autoComplete="off"
            enterKeyHint="done"
          />
        </div>
      </div>

      {mode === 'join' ? (
        <>
          <div className="label">Código de la sala</div>
          <div className="card">
            <input
              className="field code-field"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
              }
              onKeyDown={(e) => e.key === 'Enter' && canJoin && submit()}
              placeholder="CÓDIGO"
              maxLength={6}
              autoComplete="off"
              autoCapitalize="characters"
              enterKeyHint="go"
            />
          </div>
          <p className="foot-note">
            Pídeselo a quien ha creado la sala o abre el enlace que te ha
            mandado.
          </p>
        </>
      ) : (
        <>
          <div className="label">Código de la sala</div>
          <div className="card">
            <div className="segmented">
              <button
                className={codeMode === 'auto' ? 'on' : ''}
                onClick={() => setCodeMode('auto')}
              >
                Automático
              </button>
              <button
                className={codeMode === 'mine' ? 'on' : ''}
                onClick={() => setCodeMode('mine')}
              >
                Lo elijo yo
              </button>
            </div>
            {codeMode === 'mine' ? (
              <>
                <input
                  className="field code-field"
                  value={myCode}
                  onChange={(e) =>
                    setMyCode(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                    )
                  }
                  onKeyDown={(e) => e.key === 'Enter' && canCreate && submit()}
                  placeholder="TU CÓDIGO"
                  maxLength={6}
                  autoComplete="off"
                  autoCapitalize="characters"
                  enterKeyHint="go"
                />
                <p className="row-sub">De 4 a 6 letras o números.</p>
              </>
            ) : (
              <p className="row-sub mode-note">
                Te damos un código de 4 letras para compartir.
              </p>
            )}
          </div>
        </>
      )}

      <div className="cta">
        {error && <div className="lock-note error center-t">{error}</div>}
        <button
          className="btn btn-accent btn-block"
          disabled={busy || (mode === 'join' ? !canJoin : !canCreate)}
          onClick={submit}
        >
          {busy
            ? 'Un momento…'
            : !n
              ? 'Escribe tu nombre'
              : mode === 'join'
                ? 'Entrar en la sala'
                : 'Crear sala'}
        </button>
      </div>
    </div>
  )
}
