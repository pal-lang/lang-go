import { readFileSync } from "node:fs";

export const TOPIC = readFileSync(new URL("../../docs/lang/go.md", import.meta.url), "utf8");
