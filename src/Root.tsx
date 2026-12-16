import React from "react";
import { Composition } from "remotion";
import { Short } from "./Short";
import { timeline } from "./timeline";

/**
 * Composición principal. La duración, el fps y el tamaño salen de
 * src/timeline.json, que genera scripts/build_audio.py a partir de las
 * duraciones reales de las voces.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="claude-short"
      component={Short}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
