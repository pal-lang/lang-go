import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { adapterFromSpec, host } from "@pal-lang/sdk/testing";
import go from "../src/index.js";
import { importAliases, importCandidates, importLocal, modulePath, packageOf, readGoMod } from "../src/modules.js";
import { typeNames } from "../src/types.js";

const adapter = await adapterFromSpec(go, host);
const scan = (text: string, isTest = false, path = "example.go") => adapter.scan(isTest ? path.replace(/\.go$/, "_test.go") : path, Buffer.from(text), isTest);

test("the manifest names the language, and the topic follows the standard", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
  assert.deepEqual(manifest.pal.languages, [adapter.languageId]);
  assert.match(adapter.languageTopic(), /^# lang\/go: /);
  assert.ok(adapter.languageTopic().trimEnd().split("\n").length < 63);
  assert.ok(adapter.languageTopic().split("\n").every((line) => line.length <= 100));
});

test("a method is reported under the type its receiver names (@owner), wherever it is declared", () => {
  const symbols = scan(`package shop

func (st *Store) Use(items ...func(http.Handler) http.Handler) {
	st.items = append(st.items, items...)
}

type Store struct {
	handler http.Handler
	inline  bool
}

func (ps Prices) Handler(h http.Handler) http.Handler { return h }

func (t Tree[T]) Walk() {}
`).symbols;
  const byId = new Map(symbols.map((one) => [one.id, one]));
  assert.equal(byId.get("Store.Use")?.kind, "method");
  assert.equal(byId.get("Store.Use")?.parent, "Store");
  assert.equal(byId.get("Store.Use")?.receiver, "st", "@param.receiver");
  assert.deepEqual(byId.get("Store.Use")?.params.map((param) => param.name), ["items"]);
  assert.equal(byId.get("Store.Use")?.params[0]?.variadic, "rest");
  assert.equal(byId.get("Store")?.kind, "class");
  assert.equal(byId.get("Store.handler")?.kind, "field");
  assert.equal(byId.get("Store.handler")?.returnType, "http.Handler");
  // The owner of a method on a type of another file is named all the same.
  assert.equal(byId.get("Prices.Handler")?.parent, "Prices");
  assert.equal(byId.get("Tree.Walk")?.parent, "Tree");
  assert.equal(byId.get("Store.Use")?.public, true);
  assert.equal(byId.get("Store.handler")?.public, false);
});

test("a method's receiver is a local of the method written with its type", () => {
  const found = scan(`package shop

func (st *Store) Use() { st.handle() }
`);
  assert.deepEqual(found.localTypes?.map(({ in: within, name, type, kind }) => [within, name, type, kind]), [["Store.Use", "st", "*Store", "annotation"]]);
  assert.deepEqual(found.referenceSites.map(({ in: within, text }) => [within, text]), [["Store.Use", "st.handle"]]);
});

test("imports: an alias binds its name; an unaliased import binds its path's last element (importLocal); dot and blank imports", () => {
  const imports = scan(`package shop

import (
	"net/http"
	m "net/mail"
	. "strings"
	_ "embed"
	"github.com/owner/shop/v2/orders"
)
`).imports;
  assert.deepEqual(imports.map(({ local, module, name }) => [local, module, name]), [
    ["http", "net/http", null], ["m", "net/mail", null], ["*", "strings", "*"], ["_", "embed", null],
    ["orders", "github.com/owner/shop/v2/orders", null],
  ]);
  assert.deepEqual(["github.com/owner/shop/v2", "gopkg.in/yaml.v3", "fmt"].map(importLocal), ["shop", "yaml", "fmt"]);
});

test("go.mod's module path names the module's folder; an import of it is read against the importer", () => {
  assert.equal(modulePath("module github.com/owner/shop/v2\n\n// x\ngo 1.24\n"), "github.com/owner/shop/v2");
  const read = (path: string) => (path === "go.mod" ? "module github.com/owner/shop/v2\n" : null);
  assert.deepEqual(importAliases(read, "."), [
    { prefix: "github.com/owner/shop/v2", target: "", exact: true },
    { prefix: "github.com/owner/shop/v2/", target: "" },
  ]);
  assert.deepEqual(importCandidates("./orders", "store.go", "."), ["orders"]);
  assert.deepEqual(importCandidates("..", "orders/place.go", "."), ["."]);
  assert.deepEqual(importCandidates("net/http", "store.go", "."), []);
  assert.equal(packageOf("net/http"), "net");
  assert.equal(packageOf("github.com/owner/shop/v2/orders"), "github.com/owner/shop/v2");
  assert.equal(packageOf("github.com/owner/tools"), "github.com/owner/tools");
});

test("go.mod is read as a manifest: the module path is its name, each require a dependency", () => {
  const text = `module github.com/owner/shop/v2

go 1.24

require github.com/owner/tools v1.0.0

require (
	github.com/owner/log v0.2.0
	golang.org/x/text v0.14.0 // indirect
)

replace github.com/owner/log => ../log
`;
  assert.deepEqual(readGoMod(text), { name: "github.com/owner/shop/v2", dependencies: ["github.com/owner/tools", "github.com/owner/log", "golang.org/x/text"] });
  assert.equal(readGoMod("go 1.24\n"), null, "no module line: no manifest");
  assert.deepEqual(adapter.manifests?.map((one) => one.file), ["go.mod"]);
  assert.deepEqual(adapter.nonCodeExtensions, [".mod", ".sum"]);
});

test("typeNames reads Go's written types", () => {
  assert.deepEqual(typeNames("*Store"), ["Store"]);
  assert.deepEqual(typeNames("http.Handler"), ["http.Handler"]);
  assert.deepEqual(typeNames("Tree[T]"), ["Tree"]);
  assert.deepEqual(typeNames("map[string]int"), ["map"]);
  assert.deepEqual(typeNames("[]Route"), ["slice"]);
  for (const anything of ["any", "interface{}", "func(http.Handler) http.Handler", "(*Store, error)", ""]) assert.equal(typeNames(anything), null, anything);
});

test("refusals: a returned error value and an abort, by kind; a returned nil or value is none", () => {
  const found = scan(`package shop

func find(id string) (*Route, error) {
	if id == "" {
		return nil, ErrNotFound
	}
	r, err := load(id)
	if err != nil {
		return nil, err
	}
	if r == nil {
		return nil, fmt.Errorf("no route %s", id)
	}
	return r, nil
}

func boot() {
	if cfg == nil {
		panic("no config")
	}
	log.Fatalf("stop")
	os.Exit(1)
}
`);
  assert.deepEqual(found.refusals?.map(({ in: within, kind, line }) => [within, kind, line]), [
    ["find", "value", 5], ["find", "value", 9], ["find", "value", 12], ["boot", "abort", 19], ["boot", "abort", 21], ["boot", "abort", 22],
  ]);
});

test("tests: Test functions, a group of subtests, subtests by literal title, joined with /", () => {
  const found = scan(`package shop

func TestStore(t *testing.T) {
	t.Run("stores once", func(t *testing.T) {})
	t.Run(name, func(t *testing.T) {})
}

func TestPlain(t *testing.T) {}

func BenchmarkStore(b *testing.B) {}

func Testify() {}
`, true);
  assert.deepEqual(found.testGroups.map(({ id }) => id), ["TestStore"]);
  // `go test` spells a space in a title as `_` (testId.rewrite): the id holds that spelling, the title as written.
  assert.deepEqual(found.testUnits.map(({ id }) => id), ["TestStore/stores_once", "TestPlain", "BenchmarkStore"]);
  assert.equal(found.testUnits[0]!.title, "stores once");
});

test("a program main is func main in package main", () => {
  const grammar = adapter.grammarFor!("main.go")!;
  const count = (text: string) => grammar.query(adapter.mains!).matches(grammar.parse(text).rootNode).length;
  assert.equal(count("package main\n\nfunc main() { run() }\n"), 1);
  assert.equal(count("package shop\n\nfunc main() { run() }\n"), 0);
});

test("environmentReads: os.Getenv and os.LookupEnv by a literal name", () => {
  const grammar = adapter.grammarFor!("example.go")!;
  const tree = grammar.parse(`package main\n\nfunc db() {\n\t_ = os.Getenv("DB_HOST")\n\t_, _ = os.LookupEnv("DB_NAME")\n}\n`);
  const names = grammar.query(adapter.environmentReads!).matches(tree.rootNode).flatMap((match) => match.captures.filter((capture) => capture.name === "env.name").map((capture) => capture.node.text));
  assert.deepEqual(names, ["DB_HOST", "DB_NAME"]);
});

test("a switch case is a clause a marker governs alone (Go writes no else clause a marker can sit above)", () => {
  const found = scan(`package shop

func checkout(ok bool) {
	switch {
	case ok:
		charge()
	// pal-intent: money
	default:
		refund()
	}
	audit()
}
`);
  const marker = found.markers.find((one) => one.id === "intent:money:1");
  assert.equal(marker?.rule, "next");
  assert.deepEqual([marker?.span?.start.line, marker?.span?.end.line], [8, 9]);
});
