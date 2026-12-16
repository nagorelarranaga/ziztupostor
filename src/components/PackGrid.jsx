import { CheckIcon } from './Icons.jsx'
import { packStyle } from './packStyle.js'

export default function PackGrid({ packs, packId, onPick, onEditor }) {
  return (
    <div className="packs">
      {packs.map((p) => (
        <button
          key={p.id}
          className={`pack ${packId === p.id ? 'on' : ''}`}
          style={packStyle(p)}
          onClick={() => onPick(p.id)}
          aria-pressed={packId === p.id}
        >
          {packId === p.id && (
            <span className="pack-check">
              <CheckIcon size={11} />
            </span>
          )}
          <span className="pack-name">
            {p.flag && <span className="pack-flag">{p.flag}</span>}
            {p.name}
          </span>
          <span className="pack-count">
            {p.words.length} {p.words.length === 1 ? 'palabra' : 'palabras'}
          </span>
        </button>
      ))}
      {onEditor && (
        <button
          className="pack pack-add"
          onClick={onEditor}
          aria-label="Crear bloque privado"
        >
          <span className="pack-plus">+</span>
          <span className="pack-count">Nuevo</span>
        </button>
      )}
    </div>
  )
}
