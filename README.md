# Claude, revísame este código · short low-poly 3D

Short vertical (1080×1920, 30 fps, ~45 s) hecho **100 % con código**: Remotion + React + Three.js.
Claude (un robot azul con pantalla y antena) puntúa el código de un humano con gafas…
hasta que el humano le recuerda que el código lo escribió él mismo.

Recreación animada del vídeo de referencia `document_4970040012088281223 (1).mp4`, con
personajes low-poly modelados con primitivas 3D, pantallas de portátil en HTML/CSS,
voces con `edge-tts`, música lo-fi y efectos sintetizados con `numpy`.

## Vista rápida

| | |
|---|---|
| Composición Remotion | `claude-short` (1080×1920 · 30 fps · 1342 frames · 44,7 s) |
| Vídeo final | `entrega/claude-revisame-este-codigo.mp4` |
| Póster | `entrega/poster.jpg` |
| Subtítulos | `out/claude-revisame-este-codigo.srt` |
| Guion y timecodes | `guion.md` (se regenera desde `scripts/build_audio.py`) |
| Marca en el cielo | `MARCA = "proyecto-studio.com"` en `scripts/build_audio.py` |

## Tecnologías

- **Remotion 4** (`remotion`, `@remotion/cli`, `@remotion/three`) — timeline, composición, render.
- **Three.js + React Three Fiber** (`three`, `@react-three/fiber`) — escenas 3D dentro de `<ThreeCanvas>`.
- **React 18 + TypeScript** — componentes de escena y overlays 2D.
- **Python 3.12** (`edge-tts`, `numpy`) + **FFmpeg** — voz, música, SFX y mezcla.
- **GitHub Actions** — render automático con `--gl=swangle` y artefacto descargable.
- **Sin Blender**: los personajes se modelan con primitivas (cajas, esferas, conos, icosaedros facetados).

## Estructura

```
scripts/build_audio.py      guion → TTS (edge-tts) → música/SFX (numpy) → master.wav + timeline.json + SRT
src/index.ts                registerRoot
src/Root.tsx                <Composition id="claude-short"> leyendo src/timeline.json
src/Short.tsx               <Sequence> por plano + audio + overlays globales
src/timeline.ts / .json     tiempos, frases, sellos y SFX (fuente de verdad)
src/theme.ts                colores, tipografías, helpers (rng, interp…)
src/Fuentes.tsx             carga de Nunito/Fredoka con delayRender
src/glow.ts                 textura de glow para sprites aditivos + deformado low-poly
src/escenas/Humano.tsx      personaje humano low-poly (gafas cuadradas, pelo de pinchos, camiseta tan)
src/escenas/Robot.tsx       Claude robot (pantalla negra, ojos emisivos, antena-bombilla, luna, pecho rosa)
src/escenas/FondoHumano.tsx cielo nocturno + estrellas + bokeh + edificios (capa CSS)
src/escenas/FondoRobot.tsx  skyline con ventanas encendidas y bokeh cálido (capa CSS)
src/escenas/Marca.tsx       marca luminosa del cielo (solo planos del humano)
src/escenas/Portatil.tsx    portátil con editor de código, sellos de nota y tarjeta final "Tu app"
src/escenas/Subtitulos.tsx  subtítulos blancos centrados
src/escenas/PostFx.tsx      viñeta, grano de película y flash de corte
public/fonts/               Nunito (700/800/900) y Fredoka (500/700)
public/textures/grain.png   grano
public/audio/master.wav     mezcla final versionada (el render en CI no depende de la red)
out/                        SRT, stems y renders
entrega/                    vídeo final, póster y subtítulos listos para publicar
```

## Cómo regenerar el audio y el timeline

Requisitos: Python 3.12 con `edge-tts` y `numpy`, y `ffmpeg` en el PATH.

```bash
python -m pip install edge-tts numpy
npm run audio          # usa la caché de voces en public/audio/beats/*.mp3
npm run audio:force    # vuelve a sintetizar todas las voces con edge-tts
```

El script mide la duración real de cada frase y reconstruye `src/timeline.json`,
`public/audio/master.wav`, `out/claude-revisame-este-codigo.srt` y `guion.md`.
Si cambias el texto de una frase o añades planos, edita `GUION` y `PLAN` en
`scripts/build_audio.py` y vuelve a ejecutar `npm run audio`.

Voces:

- Humano: `es-MX-JorgeNeural` (rate +22 %).
- Robot: `es-CO-GonzaloNeural` (rate +28 %, pitch −10 Hz) + efecto de anillo, eco y saturación.

## Cómo renderizar

```bash
npm install --legacy-peer-deps
npm run dev            # Remotion Studio: previsualizar y editar en caliente
npm run render:fast    # 576×1024, más rápido (pruebas)
npm run render         # 1080×1920 final → out/claude-short.mp4
npm run poster         # still en out/poster.jpg
```

En Windows sin GPU dedicada conviene `--gl=angle` (usa D3D11/ANGLE y va ~3× más
rápido que `swangle` en esta máquina): el render completo a 1080×1920 tardó ~25 min
con `--concurrency=2`. Para evitar re-bundle en cada prueba:

```bash
npx remotion bundle src/index.ts --out-dir=out/bundle
npx remotion render out/bundle claude-short out/claude-short.mp4 --gl=angle --concurrency=2 --crf=18
```

El máster de `entrega/` ya está generado: 1080×1920, 30 fps, 1342 frames
(44,7 s), H.264 + AAC, ~94 MB. En GitHub Actions se usa `swangle`, que funciona
sin GPU en los runners de Linux.

## Cómo funciona la animación

- **Cortes secos** entre 21 planos, cada uno en su propio `<Sequence>`, con ligero *push-in* de cámara.
- **Humano**: cabeza icosaédrica deformada, pelo con casquete y 10 pinchos cónicos, gafas de
  montura gruesa azul pizarra, ojos con brillo; la boca es una caja que escala en Y durante
  la línea (ventana `voz.start` → `voz.start + voz.dur`); parpadeo y respiración.
- **Robot**: cajas redondeadas a lo low-poly, pantalla negra con dos ojos y barra de boca
  emisivos que parpadean y cambian de patrón al hablar; bombilla de la antena con `sprite`
  aditivo + `pointLight` (pulso más nervioso al hablar); luna creciente en la oreja y
  estrella de 8 puntas en el panel rosa del pecho.
- **Portátil**: pantalla 2D con perspectiva CSS 3D, editor con barras de colores, sello que
  entra con rebote y destello, garabatos de rotulador rojo y tecleo; la tarjeta final
  compara "La mitad de Claude · 10/10 OBRA MAESTRA ✨" con "Tu mitad · 1/10".
- **Post**: viñeta radial, grano animado (`grain.png`) y flash de corte.
- **Audio**: voz + música lo-fi (Am7–Fmaj7–Cmaj7–G6, 88 BPM, pads, bajo, batería suave,
  campanitas y vinilo) + SFX (whoosh, buzz, ding, sparkle, teclas) mezclados en `master.wav`.

## GitHub Actions

`.github/workflows/render.yml` se ejecuta en cada push a `main` o a mano
(*Actions → Render short → Run workflow*):

1. Instala dependencias y el navegador de Remotion.
2. Renderiza `claude-short` a 1080×1920 con `--gl=swangle`.
3. Genera el póster y sube el artefacto `claude-revisame-este-codigo` (vídeo, póster y SRT).
4. Opcional: si defines los secretos `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`, crea una copia
   ligera de 720×1280 (la API de bots de Telegram solo admite 50 MB) y la envía al chat.

### Enviar a Telegram

El paso de Telegram se omite si el repositorio no tiene los secretos. Para activarlo:

1. **Settings → Secrets and variables → Actions → New repository secret**.
2. Crea `TELEGRAM_BOT_TOKEN` con el token de tu bot (BotFather) y `TELEGRAM_CHAT_ID` con tu chat.
3. Ejecuta el workflow a mano (*Actions → Render short → Run workflow*) o haz un push a `main`.

El vídeo final de `entrega/` (94 MB) no se puede enviar con la API de bots; el workflow
genera `out/telegram.mp4` a 720×1280 y ~3,5 MB, con el póster como miniatura.
Para enviarlo desde tu PC con un token local:

```powershell
curl.exe -X POST "https://api.telegram.org/bot$env:TELEGRAM_BOT_TOKEN/sendVideo" `
  -F "chat_id=$env:TELEGRAM_CHAT_ID" `
  -F "video=@entrega/claude-revisame-este-codigo-telegram.mp4" `
  -F "caption=Claude, revísame este código · Proyecto Studio" `
  -F "supports_streaming=true" -F "duration=45"
```

## Créditos

- Tipo: **Nunito** y **Fredoka** (Google Fonts, SIL Open Font License).
- Voz: Microsoft Edge TTS vía `edge-tts`.
- Inspirado en el formato de [proyecto-studio-shorts](https://github.com/Proyecto-studio/proyecto-studio-shorts).
