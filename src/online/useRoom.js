import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

// Aviso cuando la anfitriona te echa de la sala
export const kickedMessage = (by) =>
  by
    ? `La anfitriona ${by} te ha echado de la sala.`
    : 'Te han echado de la sala.'

export const ERRORS = {
  nosala: 'Esa sala no existe (o ya ha terminado).',
  fuera: 'Ya no estás en esta sala.',
  cerrada: 'La anfitriona ha cerrado la sala.',
  nombre:
    'Ese nombre ya está jugando esta ronda. Elige otro o espera a que acabe.',
  llena: 'La sala está llena.',
  pocas: 'Hacen falta al menos 3 ziztuz conectadas.',
  palabras: 'Ese bloque no tiene palabras.',
  datos: 'Falta el nombre.',
  ocupada: 'Ese código ya lo está usando otra sala. Prueba con otro.',
  codigo: 'El código tiene que tener de 4 a 6 letras o números.',
  red: 'Sin conexión. Reintentando…',
}

// Conexión con una sala: estado personalizado (solo con MI papel), quién
// está conectada (Realtime Presence) y acciones. Se reconecta sola.
export function useRoom(session, onKicked) {
  const [state, setState] = useState(null)
  const [online, setOnline] = useState([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)
  const offset = useRef(0) // reloj del servidor - reloj del móvil
  const onlineRef = useRef([])
  const kickedRef = useRef(onKicked)
  useEffect(() => {
    kickedRef.current = onKicked
  })
  const code = session?.code
  const token = session?.token

  const apply = useCallback((v) => {
    if (!v) return
    if (v.error) {
      if (['fuera', 'nosala', 'cerrada', 'echada'].includes(v.error))
        kickedRef.current?.(v.error, v.by)
      else setError(v.error)
      return
    }
    if (v.now) offset.current = v.now - Date.now()
    setState((prev) => (prev && v.now && prev.now > v.now ? prev : v))
    setError(null)
  }, [])

  const refresh = useCallback(async () => {
    if (!code) return
    const { data, error: e } = await supabase.rpc('zz_state', {
      p_code: code,
      p_token: token,
    })
    if (e) setError('red')
    else apply(data)
  }, [code, token, apply])

  useEffect(() => {
    if (!code) return
    let alive = true
    const channel = supabase.channel(`zz:${code}`)
    let myPid = null

    channel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'zz_ticks',
          filter: `code=eq.${code}`,
        },
        () => refresh(),
      )
      .on('presence', { event: 'sync' }, () => {
        const pids = new Set()
        Object.values(channel.presenceState()).forEach((list) =>
          list.forEach((m) => m.pid && pids.add(m.pid)),
        )
        onlineRef.current = [...pids]
        setOnline([...pids])
      })
      .subscribe(async (status) => {
        if (!alive) return
        setConnected(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') {
          // (Re)conectada: pide el estado y avisa de que está aquí
          const { data } = await supabase.rpc('zz_state', {
            p_code: code,
            p_token: token,
          })
          if (!alive) return
          apply(data)
          myPid = data?.me?.pid
          if (myPid) channel.track({ pid: myPid })
        }
      })

    // Red de seguridad: refresca al volver a la app y cada 20 s
    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', refresh)
    const poll = setInterval(refresh, 20000)

    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', refresh)
      clearInterval(poll)
      supabase.removeChannel(channel)
    }
  }, [code, token, refresh, apply])

  const act = useCallback(
    async (type, data = {}) => {
      const { data: v, error: e } = await supabase.rpc('zz_action', {
        p_code: code,
        p_token: token,
        p_type: type,
        p_data: { ...data, online: onlineRef.current },
      })
      if (e) {
        setError('red')
        return null
      }
      if (v?.ok) return v
      apply(v)
      return v
    },
    [code, token, apply],
  )

  return {
    state,
    online,
    connected,
    error,
    clearError: () => setError(null),
    act,
    refresh,
    serverNow: () => Date.now() + offset.current,
    toLocal: (serverMs) =>
      serverMs == null ? null : serverMs - offset.current,
  }
}

// code: código elegido por la anfitriona o null = automático.
// token: el de su última sala, para poder reutilizar su propio código.
export async function createRoom(name, code = null, token = null) {
  const { data, error } = await supabase.rpc('zz_create_room', {
    p_name: name,
    p_code: code,
    p_token: token,
  })
  if (error) return { error: 'red' }
  return data
}

export async function joinRoom(code, name, token = null) {
  const { data, error } = await supabase.rpc('zz_join', {
    p_code: code,
    p_name: name,
    p_token: token,
  })
  if (error) return { error: 'red' }
  return data
}
