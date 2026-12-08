// The lang conformance kit (kit/conformance.test.ts, `npm run kit`) run whole, its result checked against what
// README.md says: no case fails, and the cases skipped for a form Go lacks (the spec's `lacks`) are these, each with
// why. A case that starts failing, or a skip that comes or goes, fails this test: the list is kept true, and printed
// on every run.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

/** The kit's cases that fail for Go, by id, and why (README.md, "Not met yet"): none. */
export const NOT_MET: Readonly<Record<string, string>> = {};

/** The kit's cases skipped whole because Go lacks the form they are about (the spec's `lacks`), and why. */
export const LACKED: Readonly<Record<string, string>> = {
  "references/mains": "one `main` per package: the case asks for two in one file (severalMains)",
  "spans/clause": "Go writes `} else {` on one line: no marker can sit above an else (clauseOnOwnLine)",
  "spans/declaration": "Go has no decorators (decorators)",
  "refusals/raise": "Go has no raise: a returned error is a refusal of kind value (raise)",
};

/** The kit's cases skipped because the plugin claims no such optional part (not a form Go lacks). */
export const NOT_CLAIMED = ["symbols/constructors", "references/awaited", "references/branches", "references/signatures", "references/dynamic"];

test("the conformance kit: no case fails; the cases skipped are those Go lacks the form for, or claims no part for", (t) => {
  const kit = fileURLToPath(new URL("../kit/conformance.test.js", import.meta.url));
  // A run of its own: without this test runner's context, which would keep the child from running its file.
  const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
  const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", kit], { encoding: "utf8", env });
  const failing = [...run.stdout.matchAll(/^ {4}not ok \d+ - ([^\s:]+):/gm)].map((match) => match[1]!);
  const passing = [...run.stdout.matchAll(/^ {4}ok \d+ - (?!.*# SKIP)(.+)$/gm)].map((match) => match[1]!);
  const skipped = [...run.stdout.matchAll(/^ {4}ok \d+ - ([^\s:]+):.*# SKIP/gm)].map((match) => match[1]!);
  const partial = passing.filter((name) => / \(not checked: /.test(name)).map((name) => name.split(":")[0]!);
  const lines = [`kit: ${passing.length} pass (${partial.length} with an expectation left out for a form Go lacks), ${skipped.length} skip, ${failing.length} not met:`,
    ...failing.map((id) => `  not met ${id}: ${NOT_MET[id] ?? "NOT LISTED"}`),
    ...skipped.map((id) => `  skipped ${id}: ${LACKED[id] ?? (NOT_CLAIMED.includes(id) ? "no such optional part claimed" : "NOT LISTED")}`),
    ...partial.map((id) => `  partly ${id}`)];
  for (const line of lines) t.diagnostic(line);
  console.log(lines.join("\n"));
  assert.ok(passing.length > 0, run.stdout + run.stderr);
  assert.deepEqual([...failing].sort(), Object.keys(NOT_MET).sort(), "a case started or stopped failing: update NOT_MET and README.md");
  assert.deepEqual([...skipped].sort(), [...Object.keys(LACKED), ...NOT_CLAIMED].sort(), "a skip came or went: update LACKED or NOT_CLAIMED and README.md");
});
