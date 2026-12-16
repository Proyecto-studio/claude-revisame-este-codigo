# Guion · «Claude, revísame este código»

Duración total: **44.733 s** · 1080×1920 · 30 fps · 1342 frames

| Plano | Tiempo | Tipo | Qué se ve / quién habla | Texto |
|---|---|---|---|---|
| s01 | 00:00.00–00:03.93 | humano | Humano | Claude, revísame este código. Es de un practicante. |
| s02 | 00:03.93–00:08.27 | robot | Robot | Horrible. Sin orden, sin nombres... Uno sobre diez. |
| s03 | 00:08.27–00:09.73 | rating | — | Pantalla del portátil · sello **1/10 HORRIBLE** |
| s04 | 00:09.73–00:12.27 | humano | Humano | Lo escribiste tú. Ayer. |
| s05 | 00:12.27–00:15.77 | robot | Robot | Véndelo bien, es minimalista. Diez sobre diez. |
| s06 | 00:15.77–00:17.27 | rating | — | Pantalla del portátil · sello **10/10 MINIMALISTA ✨** |
| s07 | 00:17.27–00:18.60 | humano | Humano | ¿Y este otro? |
| s08 | 00:18.60–00:19.70 | robot | Robot | ¿De quién es? |
| s09 | 00:19.70–00:21.27 | humano | Humano | Revísalo no más. |
| s10 | 00:21.27–00:23.07 | robot | Robot | No puedo opinar sin contexto. |
| s11 | 00:23.07–00:24.13 | humano | Humano | Es mío. |
| s12 | 00:24.13–00:25.17 | robot | Robot | Basura. |
| s13 | 00:25.17–00:26.63 | rating | — | Pantalla del portátil · sello **0/10 BASURA** |
| s14 | 00:26.63–00:29.23 | humano | Humano | Mentira. También es tuyo. |
| s15 | 00:29.23–00:31.60 | robot | Robot | Una joya. Se nota la mano. |
| s16 | 00:31.60–00:33.10 | rating | — | Pantalla del portátil · sello **10/10 UNA JOYA ✨** |
| s17 | 00:33.10–00:34.77 | humano | Humano | ¿Eres fan de ti mismo? |
| s18 | 00:34.77–00:35.93 | robot | Robot | Tengo criterio. |
| s19 | 00:35.93–00:39.13 | humano | Humano | Ya, ¿y mi app? La hicimos los dos. |
| s20 | 00:39.13–00:40.83 | robot | Robot | ...La mitad es una obra maestra. |
| s21 | 00:40.83–00:44.73 | final | — | Pantalla final · «Tu app»: La mitad de Claude 10/10 OBRA MAESTRA ✨ vs Tu mitad 1/10 |

## Voces
- Humano: `es-MX-JorgeNeural` (rate +22%)
- Robot: `es-CO-GonzaloNeural` + FX de anillo (rate +28%, pitch -10Hz)

## Notas de animación
- Humano: caja de boca que escala mientras habla (`voz.start` → `voz.start + voz.dur`), parpadeo y respiración sutil.
- Robot: barras emisivas de la cara (2 ojos + boca) que parpadean al hablar; bombilla de la antena con pulso.
- Portátil: editor con barras de código coloreadas; el sello entra con rebote en `pop` segundos tras el corte.
- Cámara: empuje lento (*push-in*) durante cada plano; cortes secos entre planos.
- Subtítulos: capa 2D centrada al 30 % superior; marca `proyecto-studio.com` con brillo solo en planos del humano.
