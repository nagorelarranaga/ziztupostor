import { useState } from 'react'
import { LockIcon } from './Icons.jsx'

// Franja de bloques privados. El código se mete en una hoja que sube desde abajo.
export default function LockCard({ onUnlock }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [codeError, setCodeError] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  async function tryUnlock() {
    if (!code.trim() || busy) return
    setBusy(true)
    setCodeError(false)
    const ok = await onUnlock(code.trim())
    setBusy(false)
    if (ok) setOpen(false)
    else setCodeError(true)
  }

  return (
    <>
      <button className="lock-strip" onClick={() => setOpen(true)}>
        <span className="lock-ico">
          <LockIcon />
        </span>
        <span className="lock-text">
          <span className="lock-title">Bloques privados</span>
          <span className="lock-sub">Pídeselo a @nagorelarranaga</span>
        </span>
        <span className="lock-go">Tengo código</span>
      </button>

      {open && (
        <div className="sheet-wrap" onClick={() => setOpen(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-label="Bloques privados"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="sheet-grab" />
            <div className="sheet-bar">
              <button className="nav-action" onClick={() => setOpen(false)}>
                Cancelar
              </button>
              <span className="nav-title">Bloques privados</span>
              <button
                className="info-dot"
                onClick={() => setShowInfo(!showInfo)}
                aria-label="Por qué está protegido"
              >
                i
              </button>
            </div>
            <div className="sheet-hero">
              <span className="sheet-ico">
                <LockIcon size={22} />
              </span>
              <h2>¿Sois el grupo?</h2>
              <p>
                Mete el código y saldrán vuestra foto, vuestros nombres y
                vuestros bloques.
              </p>
            </div>
            {showInfo && (
              <p className="lock-note">
                Está protegido porque hay cosas funables que no se pueden
                publicar. Cosa de las ziztuz 🤫
              </p>
            )}
            <input
              className="sheet-field"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && tryUnlock()}
              placeholder="Código"
              autoComplete="off"
              autoCapitalize="none"
              enterKeyHint="go"
              autoFocus
            />
            {codeError && (
              <div className="lock-note error">
                Código incorrecto, pregunta a la de siempre
              </div>
            )}
            <button
              className="btn btn-primary btn-block"
              onClick={tryUnlock}
              disabled={busy || !code.trim()}
            >
              {busy ? 'Comprobando…' : 'Desbloquear'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
