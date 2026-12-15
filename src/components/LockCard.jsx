import { useState } from 'react'

// Tarjeta para desbloquear los bloques privados con el código
export default function LockCard({ onUnlock }) {
  const [showLock, setShowLock] = useState(false)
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
    if (!ok) setCodeError(true)
  }

  return (
    <div className="card lockcard-hero">
      <div className="lock-top">
        <div>
          <div className="lock-title">Bloques privados 🔒</div>
          <div className="lock-sub">Pídele a @nagorelarranaga el código</div>
        </div>
        <button
          className="info-dot"
          onClick={() => setShowInfo(!showInfo)}
          aria-label="Por qué está protegido"
        >
          i
        </button>
      </div>
      {showInfo && (
        <p className="lock-note">
          Está protegido porque hay cosas funables que no se pueden publicar.
          Cosa de las ziztuz 🤫
        </p>
      )}
      {showLock ? (
        <>
          <input
            className="field"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && tryUnlock()}
            placeholder="Código"
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="go"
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
        </>
      ) : (
        <button
          className="btn btn-accent btn-block lock-btn"
          onClick={() => setShowLock(true)}
        >
          Tengo código →
        </button>
      )}
    </div>
  )
}
