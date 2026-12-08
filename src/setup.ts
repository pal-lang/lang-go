import { posix } from "node:path";
import type { SourceSetup } from "@pal-lang/sdk/lang";

export const sourceSetup: SourceSetup = {
  preferredExtension: ".go",
  projectFiles: ["go.mod"],
  detect(_files, project) {
    return project;
  },
  defaults(_files, source) {
    return { tests: [posix.join(source, "**/*_test.go")] };
  },
};
