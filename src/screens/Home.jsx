import {
  BoltIcon,
  ChevronIcon,
  PhoneIcon,
  PhonesIcon,
} from '../components/Icons.jsx'

// Pantalla principal: elegir cómo se juega (sin foto: la foto solo sale
// cuando se mete el código del grupo)
export default function Home({ onSingle, onOnline }) {
  return (
    <div className="screen">
      <header className="home-hero">
        <span className="app-tile">
          <BoltIcon size={30} />
        </span>
        <h1 className="hero-title">
          ZIZTU<span>POSTOR</span>
        </h1>
        <p className="home-sub">¿Quién de vosotras miente?</p>
      </header>

      <div className="label">¿Cómo jugáis?</div>
      <div className="mode-list">
        <button className="mode-row" onClick={onSingle}>
          <span className="mode-ico dark">
            <PhoneIcon />
          </span>
          <span className="mode-text">
            <span className="mode-title">Un único móvil</span>
            <span className="mode-sub">
              Os vais pasando el móvil para ver el papel y votar
            </span>
          </span>
          <span className="chev">
            <ChevronIcon />
          </span>
        </button>
        <button className="mode-row" onClick={onOnline}>
          <span className="mode-ico sand">
            <PhonesIcon />
          </span>
          <span className="mode-text">
            <span className="mode-title">Multijugador</span>
            <span className="mode-sub">
              Cada una con su móvil, en una sala con código
            </span>
          </span>
          <span className="chev">
            <ChevronIcon />
          </span>
        </button>
      </div>

      <div className="label">Cómo se juega</div>
      <div className="group">
        <div className="group-row">
          <span className="step-n">1</span>
          <span>Cada una mira su palabra en secreto</span>
        </div>
        <div className="group-row">
          <span className="step-n">2</span>
          <span>Por turnos, decís una pista</span>
        </div>
        <div className="group-row">
          <span className="step-n sand">3</span>
          <span>Votad a la ziztupostor</span>
        </div>
      </div>
    </div>
  )
}
