import { useState } from 'react'

// Pantalla principal: elegir cómo se juega
export default function Home({ groupImg = null, onSingle, onOnline }) {
  const [groupImgErr, setGroupImgErr] = useState(false)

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

      <div className="label">¿Cómo jugáis?</div>
      <div className="mode-list">
        <button className="mode-tab mode-big" onClick={onSingle}>
          <span className="mode-emoji">📱</span>
          <span className="mode-title">Un único móvil</span>
          <span className="mode-sub">
            Os vais pasando el móvil para ver el papel y votar
          </span>
        </button>
        <button className="mode-tab mode-big" onClick={onOnline}>
          <span className="mode-emoji">👯‍♀️</span>
          <span className="mode-title">Multijugador</span>
          <span className="mode-sub">
            Cada una con su móvil, en una sala con código
          </span>
        </button>
      </div>
    </div>
  )
}
