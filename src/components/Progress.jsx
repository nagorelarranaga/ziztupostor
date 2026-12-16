// Puntitos de progreso (1 de N), como en iOS
export default function Progress({ i, n }) {
  return (
    <span className="dots" aria-label={`${i + 1} de ${n}`}>
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className={k === i ? 'on' : k < i ? 'done' : ''} />
      ))}
    </span>
  )
}
