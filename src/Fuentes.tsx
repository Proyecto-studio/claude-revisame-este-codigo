import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Carga las tipografías locales de /public/fonts antes de capturar frames.
 * Mismo patrón que usa proyecto-studio-shorts (delayRender + FontFaceSet).
 */
export const Fuentes: React.FC = () => {
  const [handle] = useState(() => delayRender("Cargando tipografías"));
  useEffect(() => {
    const fonts = (document as Document & { fonts: FontFaceSet }).fonts;
    Promise.all([
      fonts.load("700 40px Nunito"),
      fonts.load("800 40px Nunito"),
      fonts.load("900 40px Nunito"),
      fonts.load("700 40px Fredoka"),
      fonts.load("500 40px Fredoka"),
    ])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  return (
    <style>{`
      @font-face {
        font-family: 'Fredoka';
        src: url('${staticFile("fonts/Fredoka-Bold.ttf")}') format('truetype');
        font-weight: 700;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Fredoka';
        src: url('${staticFile("fonts/Fredoka-Medium.ttf")}') format('truetype');
        font-weight: 500;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Nunito';
        src: url('${staticFile("fonts/Nunito-Bold.ttf")}') format('truetype');
        font-weight: 700;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Nunito';
        src: url('${staticFile("fonts/Nunito-ExtraBold.ttf")}') format('truetype');
        font-weight: 800;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Nunito';
        src: url('${staticFile("fonts/Nunito-Black.ttf")}') format('truetype');
        font-weight: 900;
        font-style: normal;
        font-display: block;
      }
    `}</style>
  );
};
