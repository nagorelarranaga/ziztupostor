import { useState } from 'react'

// Tarjeta "mantén pulsado para ver" con el papel de cada ziztu.
// role: { impostor, word, hintText }. look: colores/estampado del bloque.
export default function RoleCard({ look, role, onSeen }) {
  const [show, setShow] = useState(false)
  const impostor = role.impostor

  function reveal(v) {
    setShow(v)
    if (v) {
      onSeen?.()
      navigator.vibrate?.(15)
    }
  }

  return (
    <div
      className={`peek ${show ? 'show' : ''} ${impostor && show ? 'imp' : ''}`}
      style={
        show
          ? {
              borderColor: 'transparent',
              background: look.packImg
                ? `linear-gradient(160deg, ${look.g1}${impostor ? '44' : '99'}, ${look.g2}${impostor ? '44' : '99'}), linear-gradient(180deg, rgba(0,0,0,${impostor ? '.62' : '.3'}), rgba(0,0,0,${impostor ? '.8' : '.55'})), url('${look.packImg}') center/cover`
                : impostor
                  ? 'linear-gradient(150deg, #8a6f55, #3a2f26)'
                  : `linear-gradient(140deg, ${look.g1 || '#8a8a8e'}, ${look.g2 || '#3a3a3c'})`,
            }
          : undefined
      }
      onPointerDown={() => reveal(true)}
      onPointerUp={() => reveal(false)}
      onPointerLeave={() => reveal(false)}
      onPointerCancel={() => reveal(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {show ? (
        impostor ? (
          <div className="peek-in">
            <img className="bolt bolt-imp" src="rayo.png" alt="" />
            <div className="word-big">ERES ZIZTUPOSTOR</div>
            {role.hintText && <div className="hint-pill">{role.hintText}</div>}
            <p className="peek-sub">Disimula. Nadie puede saber que eres tú.</p>
          </div>
        ) : (
          <div className="peek-in">
            <div className="peek-kicker">tu palabra es</div>
            <div className="word-big">{role.word}</div>
            <div className="pack-tag">
              {look.packFlag ? `${look.packFlag} ` : ''}
              {look.packName}
            </div>
            <p className="peek-sub">
              Da pistas sin decirla. La ziztupostor no la conoce.
            </p>
          </div>
        )
      ) : (
        <div className="peek-in">
          <div className="hold-label">Mantén pulsado para ver</div>
          <p className="peek-sub">
            Suelta para ocultar · que nadie mire por encima
          </p>
        </div>
      )}
    </div>
  )
}
