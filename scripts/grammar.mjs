#!/usr/bin/env node
// The adapter ships its grammar as one .wasm file, so it has no runtime dependency. The file is committed under
// grammar/ (tree-sitter-go 0.25.0's prebuilt tree-sitter-go.wasm, with its LICENSE), as the manifest's `pal.grammar`
// names. With that package installed beside this one, the build copies it again from there; without it, the committed
// file is used.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const pkg = resolve(import.meta.dirname, "..");
let grammar = null;
try { grammar = dirname(createRequire(join(pkg, "package.json")).resolve("tree-sitter-go/package.json")); } catch { grammar = null; }
if (grammar) {
  mkdirSync(join(pkg, "grammar"), { recursive: true });
  copyFileSync(join(grammar, "tree-sitter-go.wasm"), join(pkg, "grammar", "go.wasm"));
  copyFileSync(join(grammar, "LICENSE"), join(pkg, "grammar", "LICENSE"));
} else if (!existsSync(join(pkg, "grammar", "go.wasm")) || !existsSync(join(pkg, "grammar", "LICENSE"))) {
  throw new Error("grammar/go.wasm or grammar/LICENSE is missing, and tree-sitter-go is not installed to copy them from");
}
