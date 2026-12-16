const TIMER_OPTIONS = [
  { label: 'Sin límite', value: 0 },
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
  { label: '3 min', value: 180 },
  { label: '5 min', value: 300 },
]

// Ajustes de la ronda: nº de ziztupostors, pista y tiempo de debate
export default function RoundOptions({
  impostors: imp,
  maxImpostors,
  setImpostors,
  playerCount,
  hint,
  setHint,
  timer,
  setTimer,
  readOnly = false,
}) {
  return (
    <div
      className={readOnly ? 'readonly' : undefined}
      style={{ display: 'contents' }}
    >
      <div className="card row-between">
        <div>
          <div className="row-title">Ziztupostors</div>
          <div className="row-sub">
            {imp} {imp === 1 ? 'ziztupostorra' : 'ziztupostors'} ·{' '}
            {Math.max(0, playerCount - imp)} inocentes
          </div>
        </div>
        <div className="stepper">
          <button
            disabled={readOnly}
            onClick={() => setImpostors(Math.max(1, imp - 1))}
            aria-label="Menos ziztupostors"
          >
            -
          </button>
          <b>{imp}</b>
          <button
            disabled={readOnly}
            onClick={() => setImpostors(Math.min(maxImpostors, imp + 1))}
            aria-label="Más ziztupostors"
          >
            +
          </button>
        </div>
      </div>

      <div className="card row-between">
        <div>
          <div className="row-title">Pista para ziztupostor</div>
          <div className="row-sub">
            Recibe una pista de la palabra (o la categoría)
          </div>
        </div>
        <button
          className={`switch ${hint ? 'on' : ''}`}
          role="switch"
          aria-checked={hint}
          disabled={readOnly}
          onClick={() => setHint(!hint)}
        >
          <span className="knob" />
        </button>
      </div>

      <div className="card">
        <div className="row-title">Tiempo de debate</div>
        <div className="optrow">
          {TIMER_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={`pill ${timer === o.value ? 'on' : ''}`}
              disabled={readOnly}
              onClick={() => setTimer(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
