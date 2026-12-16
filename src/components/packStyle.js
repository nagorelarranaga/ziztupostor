// Fondo de la tarjeta de un bloque (estampado + colores)
export function packStyle(p) {
  return p.img
    ? {
        background: `linear-gradient(160deg, ${p.g1}55, ${p.g2}55), linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.62)), url('${p.img}') center/cover no-repeat, linear-gradient(140deg, ${p.g1}, ${p.g2})`,
      }
    : { '--g1': p.g1, '--g2': p.g2 }
}
