import { Composition } from "remotion";
import { registry } from "../deck/registry";
import { FPS, WIDTH, HEIGHT } from "../constants";

export const RemotionRoot = () => (
  <>
    {registry.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={entry.component}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
  </>
);
