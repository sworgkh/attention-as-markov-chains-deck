import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Player } from "@remotion/player";
import { registry } from "../src/deck/registry";
import { FPS, WIDTH, HEIGHT } from "../src/constants";

describe("slides", () => {
  for (const entry of registry) {
    it(`renders "${entry.id}" without throwing`, () => {
      expect(() =>
        render(
          <Player
            component={entry.component}
            durationInFrames={entry.durationInFrames}
            fps={FPS}
            compositionWidth={WIDTH}
            compositionHeight={HEIGHT}
          />,
        ),
      ).not.toThrow();
    });
  }
});
