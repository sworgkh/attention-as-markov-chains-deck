import type { SlideEntry } from "./types";
import { FPS } from "../constants";
import { TitleSlide } from "../slides/TitleSlide";
import { BulletsSlide } from "../slides/BulletsSlide";
import { DiagramSlide } from "../slides/DiagramSlide";
import { CodeSlide } from "../slides/CodeSlide";

const sec = (s: number) => Math.round(s * FPS);

export const registry: SlideEntry[] = [
  { id: "title", title: "Title", component: TitleSlide, durationInFrames: sec(4) },
  { id: "bullets", title: "Key Points", component: BulletsSlide, durationInFrames: sec(5) },
  { id: "diagram", title: "Diagram", component: DiagramSlide, durationInFrames: sec(4) },
  { id: "code", title: "Code", component: CodeSlide, durationInFrames: sec(4) },
];
