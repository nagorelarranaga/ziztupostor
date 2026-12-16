# ⚡ ZIZTUPOSTOR

El juego del impostor hecho a medida para mi cuadrilla 💛 Una persona recibe
"ZIZTUPOSTOR" mientras las demás ven una palabra secreta. Ronda de pistas,
debate, votación secreta y drama. Mucho drama. 🎭

Nada de apps ni registros. Al abrir la web eliges cómo jugáis:

- 📱 **Un único móvil**: os vais pasando el móvil para ver el papel y votar.
- 👯‍♀️ **Multijugador**: cada una con su móvil, en una sala con código.

## 🚀 Jugar en local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Para probar en el móvil (misma wifi), arranca con
`npm run dev -- --host` y abre la IP que muestra Vite.

## 🎮 Un único móvil

1. **Ziztuz** 👯‍♀️: añade los nombres (mínimo 3). Se quedan guardados en el
   móvil. Con los bloques privados desbloqueados, "Restaurar ziztuz de la
   cuadrilla" vuelve a poner a las de siempre.
2. **Bloque** 🎨: elige una categoría o crea la vuestra con **"Nuevo bloque"**.
3. **Partida** ⚙️: cuántas ziztupostors hay, si reciben una pista y si el
   debate tiene temporizador (sin límite, 1, 2, 3 o 5 minutos).
4. **Revelación** 🤫: pasa el móvil una a una. Cada ziztu **mantiene pulsado**
   para ver su papel en secreto y suelta para ocultarlo.
5. **Debate** 🗣️: ronda de pistas por turnos, con el temporizador si lo hay.
6. **Votación** 🗳️: cada una vota en secreto quién cree que es la ziztupostor.
7. **Resultado** ⚡: se revela la palabra, la(s) ziztupostor(s) y el marcador.
   Desde ahí, revancha con los mismos ajustes o vuelta a la configuración.

En una misma sesión no se repiten palabras. Cuando un bloque se acaba, vuelve a
empezar.

## 📱 Multijugador: cada una con su móvil

En la pantalla inicial, **"Multijugador"**:

1. **Crear sala** 👑: escribes tu nombre y eliges el código. Puede ser
   automático (4 letras) o lo eliges tú (de 4 a 6 letras o números). Después
   eliges el bloque y los ajustes, como siempre.
2. **Unirme** 🙋‍♀️: las demás escriben su nombre y el código de la sala.
   También se puede entrar con un enlace del tipo `?sala=CODIGO`.
3. Cada móvil recibe **solo su papel**: lo reparte el servidor y la
   ziztupostor nunca recibe la palabra. Las pistas, en voz alta.
4. Se vota desde cada móvil. Cuando votan todas, sale el resultado en todos.

Más cosas de la sala:

- Las invitadas ven el bloque y los ajustes, pero bloqueados: solo los cambia
  la anfitriona. El marcador lo ven todas.
- La anfitriona puede **echar** a alguien (le sale "La anfitriona X te ha
  echado"). Si **cierra la sala**, salen todas.
- Si un móvil se bloquea o se recarga la página, vuelve solo a la sala con su
  papel ("Tienes una sala abierta").
- Si alguien se queda sin batería, la anfitriona puede cerrar la votación sin
  su voto o empezar el debate sin esperarla.
- Si se va la anfitriona, otra puede "coger el mando".
- Para los bloques privados, solo la anfitriona necesita el código: las demás
  no ven los bloques, solo su palabra.

### Cómo está montado

- **Supabase** (plan gratis) guarda las salas y avisa a los móviles en tiempo
  real. Toda la lógica está en `supabase/multijugador.sql`: tablas que nadie
  puede leer desde la web y funciones `zz_*` que eligen la palabra, reparten
  papeles y cuentan votos. Cada móvil solo puede pedir *su* vista de la sala.
- Para montarlo en un proyecto nuevo: pega `supabase/multijugador.sql` en el
  **SQL Editor** de Supabase y dale a Run (se puede repetir sin problema).
- Variables (públicas, no son secretos):
  - `VITE_SUPABASE_URL` → la Project URL
  - `VITE_SUPABASE_KEY` → la clave anon / publishable

  En local van en `.env.local` (copia `.env.example`). En Vercel, en
  **Settings → Environment Variables** (Production y Preview). Sin ellas no
  sale la pantalla de elegir modo: la web va directa al modo de un único
  móvil.
- Si cambias de proyecto de Supabase, cambia también su dominio en el
  `connect-src` de `vercel.json`.
- Ojo: un proyecto gratis de Supabase se pausa tras una semana sin uso. Se
  reactiva desde su panel.
- Para probar en local, abre varias pestañas en `http://localhost:5173`: cada
  pestaña es una jugadora distinta.

## 🏆 Puntuación

- Las ziztuz cazan a la ziztupostor → +1 a cada inocente.
- La ziztupostor escapa → +2 a cada ziztupostor.
- El marcador dura mientras la web está abierta. Al cerrarla, empieza de cero.
- Si quitas a una ziztu de la lista, también se borran sus puntos.

## 🔒 Bloques privados (IMPORTANTE)

El repo solo trae bloques **genéricos** (Comida, Sitios, Animales, Cosas de
casa, De fiesta, Profesiones y Viajes). Las palabras privadas de la cuadrilla
nunca llegan al repositorio. Hay tres vías:

1. **Código** 🔑 (en la web desplegada): en "Bloques privados", el botón
   **"Tengo código →"**. Funciona en los dos modos. El código no se guarda:
   hay que meterlo en cada sesión, y volver a la pantalla principal lo pide
   otra vez. Con los bloques privados aparece también **"Todo mezclado"**,
   con todas las palabras juntas.
2. **Editor en la app**: "Nuevo bloque" en la lista de bloques. Se guarda en
   `localStorage` del móvil. Nada sale del dispositivo. 🤫
3. **Archivo local**: copia `public/words.private.example.json` a
   `public/words.private.json` y edítalo. Está en `.gitignore`, así que **nunca
   se sube a GitHub**. La app lo detecta sola al arrancar.

```json
{
  "players": [
    "Ziztu 1",
    { "name": "Ziztu 2", "img": "private/ziztu2.jpg" },
    "Ziztu 3"
  ],
  "groupImg": "private/cuadrilla.jpg",
  "packs": [
    {
      "id": "bloque1",
      "name": "NUESTRO BLOQUE",
      "img": "private/bloque1.jpg",
      "flag": "🇵🇹",
      "g1": "#c8a684",
      "g2": "#8a6f55",
      "words": [
        { "w": "Palabra uno", "h": "pista para ziztupostor" },
        { "w": "Palabra sin pista", "h": null },
        "También vale texto plano"
      ]
    }
  ]
}
```

- `players` (opcional): ziztuz predeterminadas. Se cargan la primera vez;
  después se pueden quitar o añadir en la app y se guardan en el móvil.
  Cada una puede ser `"Nombre"` o `{ "name": "Nombre", "img": "private/foto.jpg" }`
  para foto de perfil (las fotos van en `public/private/`, ignoradas por git).
- `groupImg` (opcional): foto del grupo 📸
- `packs`: lista de bloques. Si existen, **sustituyen** a los genéricos. Cada
  bloque necesita al menos 3 palabras.
- `img` (opcional): estampado de la tarjeta. Usa `public/patterns/` para
  imágenes que sí pueden subir al repo (aparecen en la web desplegada) o
  `public/private/` para las que no.
- `flag` (opcional): una bandera para la tarjeta del bloque.
- `g1`/`g2` (opcional): colores de la tarjeta, en hex.
- `h` es la **pista que ve la ziztupostor** (opcional). También puedes usar
  `"word"`/`"hint"` como claves, o strings sin pista.

> ⚠️ Si haces `npm run build`, recuerda que `dist/` incluirá una copia de
> `words.private.json` y `public/private/` si existen. Para una versión
> pública, bórralos antes de compilar o usa solo el editor de la app.

## 🌍 Desplegar en Vercel

La web pública no incluye las palabras privadas: se sirven desde la función
`api/words.js` solo si el código es correcto. Para desplegar:

1. Sube el repo a GitHub (puede ser público, no hay datos privados ✅).
2. En Vercel: **Import project** → elige el repo → Deploy (detecta Vite solo).
3. Genera las variables ejecutando `npm run photoenv`. Escribe
   `public/private/vercel-env.txt` (ignorado por git) con todo listo.
4. En **Settings → Environment Variables** crea, desde ese archivo:
   - `ZIZTU_CODE` → el código que queráis (ej. `ziztu2024`) 🔑
   - `ZIZTU_WORDS` → el JSON completo de vuestras palabras
   - `ZIZTU_IMG_<NOMBRE>` → una por cada foto de perfil (data URL ya
     comprimida a avatar, generada por el script)
   - `ZIZTU_GROUP_IMG` → la foto de grupo
5. Para el multijugador, añade también `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_KEY` (ver "Cómo está montado").
6. Redeploy. Listo: el botón **"Tengo código →"** desbloquea los bloques
   privados y las fotos de perfil. 🎉

Si una jugadora no tiene `ZIZTU_IMG_`, se muestra su inicial. Los estampados
(`public/patterns/`) sí se suben en el repo y se ven siempre.

## 🛠️ Tech

React 19 + Vite. Función serverless en `api/`. En el modo de un único móvil
todo el estado está en el dispositivo (`localStorage`). El multijugador usa
Supabase y solo se descarga si se usa. PWA: se puede "Añadir a pantalla de
inicio" y mantiene la pantalla encendida durante la partida. ⚡

## 📦 Publicar (estático, sin código)

```bash
npm run build   # genera dist/ - súbelo a Netlify/GitHub Pages
```

Sin función serverless no hay desbloqueo por código: solo los bloques
genéricos (más los creados en el editor de la app).
