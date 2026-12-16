import { BackIcon } from './Icons.jsx'

// Barra superior estilo iOS: volver a la izquierda, acción a la derecha
export default function NavBar({ onBack, title, right }) {
  return (
    <div className="navbar">
      {onBack ? (
        <button className="nav-back" onClick={onBack} aria-label="Volver">
          <BackIcon />
        </button>
      ) : (
        <span className="nav-spacer" />
      )}
      {title ? <span className="nav-title">{title}</span> : <span />}
      {right || <span className="nav-spacer" />}
    </div>
  )
}

export function NavAction({ children, onClick }) {
  return (
    <button className="nav-action" onClick={onClick}>
      {children}
    </button>
  )
}

export function LargeTitle({ children, sub }) {
  return (
    <header className="large-title">
      <h1>{children}</h1>
      {sub && <p>{sub}</p>}
    </header>
  )
}
