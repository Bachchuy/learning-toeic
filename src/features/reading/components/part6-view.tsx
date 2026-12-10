import type { ReadingPassage } from "../types";
import { ReadingWorkspace } from "./reading-workspace";

export function Part6View({ passage }: { passage: ReadingPassage }) {
  return <ReadingWorkspace passage={passage} />;
}
