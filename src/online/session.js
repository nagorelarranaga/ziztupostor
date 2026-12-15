// Sesión de la sala en este móvil: { code, token, name }.
// sessionStorage = esta pestaña (así se puede probar con varias pestañas);
// localStorage = para poder volver a la sala si se cierra el navegador.
const KEY = 'zz.room'

export function loadSession() {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const s = JSON.parse(store.getItem(KEY))
      if (s?.code && s?.token)
        return { ...s, fromTab: store === sessionStorage }
    } catch {
      /* nada */
    }
  }
  return null
}

export function saveSession(s) {
  const v = JSON.stringify({ code: s.code, token: s.token, name: s.name })
  sessionStorage.setItem(KEY, v)
  localStorage.setItem(KEY, v)
  localStorage.setItem('zz.myName', s.name)
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
  localStorage.removeItem(KEY)
}

export const lastName = () => localStorage.getItem('zz.myName') || ''
