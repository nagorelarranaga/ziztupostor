export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function createRound(players, impostorCount, word, category, impostorHint) {
  const impostors = shuffle(players.map((_, i) => i)).slice(0, impostorCount)
  const start = Math.floor(Math.random() * players.length)
  return { players, impostors, word, category, impostorHint, start, votes: {} }
}

export function tally(votes) {
  const t = {}
  for (const s of Object.values(votes)) t[s] = (t[s] || 0) + 1
  return t
}

export function mostVoted(t) {
  let best = null
  let max = 0
  let tie = false
  for (const [k, v] of Object.entries(t)) {
    const i = Number(k)
    if (v > max) {
      max = v
      best = i
      tie = false
    } else if (v === max) {
      tie = true
    }
  }
  return { index: tie ? null : best, votes: max, tie }
}

// Resultado de la votación. votes: { indiceVotante: indiceSospechosa }
// (El modo multijugador hace lo mismo en SQL: zz_finish en
// supabase/multijugador.sql. Si cambias las reglas, cambia las dos.)
export function resolveVotes(round, votes) {
  const t = tally(votes)
  const mv = mostVoted(t)
  const caught = !mv.tie && round.impostors.includes(mv.index)
  return { caught, accused: mv.index, tie: mv.tie, tally: t }
}

// Suma los puntos de la ronda al marcador {nombre: puntos}
export function addScores(scores, round, caught) {
  const next = { ...scores }
  round.players.forEach((p, i) => {
    const isImp = round.impostors.includes(i)
    const won = caught ? !isImp : isImp
    next[p] = (next[p] || 0) + (won ? (isImp ? 2 : 1) : 0)
  })
  return next
}
