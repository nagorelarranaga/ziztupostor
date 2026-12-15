export default function PackGrid({ packs, packId, onPick, onEditor }) {
  return (
    <div className="packs">
      {packs.map((p) => (
        <button
          key={p.id}
          className={`pack ${packId === p.id ? 'on' : ''}`}
          style={
            p.img
              ? {
                  background: `linear-gradient(160deg, ${p.g1}55, ${p.g2}55), linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.62)), url('${p.img}') center/cover no-repeat, linear-gradient(140deg, ${p.g1}, ${p.g2})`,
                }
              : { '--g1': p.g1, '--g2': p.g2 }
          }
          onClick={() => onPick(p.id)}
        >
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
          <span className="pack-count">Nuevo bloque</span>
        </button>
      )}
    </div>
  )
}
