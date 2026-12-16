import Avatar from '../components/Avatar.jsx'

// onRematch = null → este móvil no manda (multijugador): espera a la anfitriona
export default function Results({
  round,
  photos = {},
  scores,
  onRematch,
  onSetup,
  setupLabel = 'Volver al inicio',
}) {
  const { result } = round
  const impostorNames = round.impostors.map((i) => round.players[i])
  const maxVotes = Math.max(1, ...Object.values(result.tally))
  const accusedName =
    result.accused != null ? round.players[result.accused] : null
  const standings = Object.entries(scores).sort((a, b) => b[1] - a[1])

  return (
    <div className="screen">
      <div className={`outcome ${result.caught ? 'win' : 'lose'}`}>
        <span className="outcome-kicker">
          {result.caught
            ? 'Cazada'
            : result.tie
              ? 'Empate en la votación'
              : 'Se escapó'}
        </span>
        <h2 className="outcome-title">
          {result.caught ? 'Ziztubizian gana' : 'Gana ziztupostor'}
        </h2>
        {accusedName && (
          <p className="outcome-sub">
            La más votada: <b>{accusedName}</b>
          </p>
        )}
      </div>

      <div className="result-tiles">
        <div
          className="tile tile-word"
          style={
            round.packImg
              ? {
                  background: `linear-gradient(160deg, ${round.g1}66, ${round.g2}88), linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.55)), url('${round.packImg}') center/cover`,
                }
              : {
                  background: `linear-gradient(140deg, ${round.g1 || '#4a4a4e'}, ${round.g2 || '#1c1c1e'})`,
                }
          }
        >
          <span className="tile-kicker">La palabra era</span>
          <span className="tile-word-text">{round.word}</span>
        </div>
        <div className="tile">
          <span className="tile-kicker">
            {round.impostors.length === 1 ? 'Ziztupostorra' : 'Ziztupostors'}
          </span>
          {impostorNames.map((n) => (
            <span key={n} className="tile-person">
              <Avatar name={n} i={round.players.indexOf(n)} img={photos[n]} />
              {n}
            </span>
          ))}
        </div>
      </div>

      <div className="label">Votos</div>
      <div className="group">
        {round.players.map((p, i) => {
          const v = result.tally[i] || 0
          return (
            <div key={p} className="group-row tally-row">
              <span className="tally-name">{p}</span>
              <div className="tally-track">
                <div
                  className={`tally-bar ${round.impostors.includes(i) ? 'imp' : ''}`}
                  style={{ width: `${(v / maxVotes) * 100}%` }}
                />
              </div>
              <span className="tally-n">{v}</span>
            </div>
          )
        })}
      </div>

      {standings.length > 0 && (
        <>
          <div className="label">Marcador</div>
          <div className="group">
            {standings.map(([n, s], k) => (
              <div key={n} className="group-row score-row">
                <span className="score-pos">{k + 1}</span>
                <span className="score-name">{n}</span>
                <span className="score-pts">{s}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="cta">
        {onRematch ? (
          <button className="btn btn-accent btn-block" onClick={onRematch}>
            Otra ronda
          </button>
        ) : (
          <p className="peek-sub center-t">
            Esperando a que la anfitriona empiece otra ronda…
          </p>
        )}
        {onSetup && (
          <button className="btn btn-plain btn-block" onClick={onSetup}>
            {setupLabel}
          </button>
        )}
      </div>
    </div>
  )
}
