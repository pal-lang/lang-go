import { posix } from "node:path";
import type { ImportAlias, ManifestRead } from "@pal-lang/sdk/lang";

/** The module path a `go.mod` declares (`module example.com/shop/v2`), or null. */
export function modulePath(text: string): string | null {
  for (const line of text.split("\n")) {
    const match = /^\s*module\s+("?)([^\s"]+)\1\s*(?:\/\/.*)?$/.exec(line);
    if (match) return match[2]!;
  }
  return null;
}

/**
 * The import aliases a Go project declares: its `go.mod` module path names the folder `go.mod` is in, so
 * `example.com/shop/v2/orders` is the folder `orders` of the module. Read from the source's folder up to
 * the repository root; the nearest `go.mod` wins.
 */
export function importAliases(read: (path: string) => string | null, sourcePath: string): ImportAlias[] {
  for (let dir = sourcePath; ; dir = posix.dirname(dir)) {
    const file = dir === "." || dir === "" ? "go.mod" : `${dir}/go.mod`;
    const text = read(file);
    if (text !== null) {
      const module = modulePath(text);
      if (!module) return [];
      const target = dir === "." || dir === "" ? "" : dir;
      return [{ prefix: module, target, exact: true }, { prefix: `${module}/`, target: target === "" ? "" : `${target}/` }];
    }
    if (dir === "." || dir === "" || dir === "/") return [];
  }
}

/**
 * The module paths an import names. Core rewrites an import of the project's own module (through `importAliases`) to
 * a path relative to the importing file; such a path is read against the importer's folder and names a folder of the
 * source. Any other import path (`net/http`, `github.com/x/y`) is a package outside the source: `[]`.
 * A Go import names a folder (a package of several files); the candidates name the folder, which `moduleFiles` can only
 * turn into files by a fixed name; with `moduleScope` `directory`, core reads the folder as the module.
 */
export function importCandidates(module: string, importer: string, sourcePath = "."): string[] {
  if (!module.startsWith("./") && !module.startsWith("../") && module !== "." && module !== "..") return [];
  const file = posix.join(sourcePath, posix.dirname(importer), module);
  const resolved = posix.relative(sourcePath, file) || ".";
  return resolved === ".." || resolved.startsWith("../") ? [] : [resolved];
}

/**
 * An import path's package, its top: a standard-library path's first element (`net` for `net/http`), a hosted path's
 * repository (`example.com/shop/v2` is not hosted; `github.com/owner/repo` for `github.com/owner/repo/v2/orders`), with
 * its major version when written (`github.com/owner/repo/v2`).
 */
export function packageOf(module: string): string {
  const parts = module.split("/");
  if (!parts[0]!.includes(".")) return parts[0]!;
  const top = parts.slice(0, 3);
  if (/^v\d+$/.test(parts[3] ?? "")) top.push(parts[3]!);
  return top.join("/");
}

/**
 * What an unaliased import binds: the package's name, which Go reads from the package's own `package` clause. The
 * convention the standard library and most packages keep is the path's last element, a major-version element
 * (`v5`) skipped and a `gopkg.in` version (`yaml.v3`) cut: `net/http` binds `http`, `example.com/shop/v2` binds
 * `shop`. A package named otherwise than its folder binds the wrong name here (not read: PAL reads written facts of the
 * importing file only).
 */
export function importLocal(module: string): string {
  const parts = module.split("/").filter(Boolean);
  let last = parts.at(-1) ?? module;
  if (/^v\d+$/.test(last) && parts.length > 1) last = parts.at(-2)!;
  return last.replace(/\.v\d+$/, "");
}

/**
 * A `go.mod` read as a manifest: the module path is the package's name, each `require` (one line, or each line of a
 * `require ( … )` block, `// indirect` ones too) a module path it depends on. A `go.mod` declares no entry: a Go
 * program's main is its `func main` in `package main`, read by the `mains` query. `null` for a file with no `module`
 * line.
 */
export function readGoMod(text: string): ManifestRead | null {
  const name = modulePath(text);
  if (name === null) return null;
  const dependencies: string[] = [];
  let block = false;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    if (block) {
      if (line === ")") { block = false; continue; }
      const found = /^("?)([^\s"]+)\1\s+\S+/.exec(line);
      if (found) dependencies.push(found[2]!);
      continue;
    }
    if (/^require\s*\($/.test(line)) { block = true; continue; }
    const one = /^require\s+("?)([^\s"(]+)\1\s+\S+/.exec(line);
    if (one) dependencies.push(one[2]!);
  }
  return { name, dependencies: [...new Set(dependencies)] };
}
