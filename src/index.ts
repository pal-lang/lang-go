import type { AdapterSpec, CodeSymbol } from "@pal-lang/sdk/lang";
import { importAliases, importCandidates, importLocal, packageOf, readGoMod } from "./modules.js";
import { sourceSetup } from "./setup.js";
import { TOPIC } from "./topic.js";
import { typeNames } from "./types.js";

/** `func (s *Store) Get(key string, fallback int)`: Go's own notation, receiver left out. */
function formatSignature(found: CodeSymbol): string {
  if (found.kind !== "function" && found.kind !== "method") return found.bases.length ? `${found.name} (embeds ${found.bases.join(", ")})` : found.name;
  const params = found.params.map((param) => `${param.name} ${param.variadic === "rest" ? "..." : ""}${param.type ?? ""}`.trim());
  const typeParameters = found.typeParameters?.length ? `[${found.typeParameters.join(", ")}]` : "";
  return `${found.name}${typeParameters}(${params.join(", ")})${found.returnType ? ` ${found.returnType}` : ""}`;
}

/** Go's integer forms: `0x1F`, `0o17`, `017` (octal), `0b101`, digits with `_`; a float as written. */
function numberValue(text: string): number {
  const clean = text.replaceAll("_", "");
  if (/^0[0-7]+$/.test(clean)) return Number.parseInt(clean.slice(1), 8);
  return Number(clean);
}

const PREDECLARED_TYPES = ["bool", "byte", "complex64", "complex128", "error", "float32", "float64", "int", "int8", "int16", "int32",
  "int64", "rune", "string", "uint", "uint8", "uint16", "uint32", "uint64", "uintptr", "any", "comparable"];
const PREDECLARED_FUNCTIONS = ["append", "cap", "clear", "close", "complex", "copy", "delete", "imag", "len", "make", "max", "min",
  "new", "panic", "print", "println", "real", "recover"];

const go: AdapterSpec = {
  languageId: "go",
  sourceSetup,
  fileExtensions: [".go"],
  lineComment: "//",
  grammar: new URL("../../grammar/go.wasm", import.meta.url),
  queries: new URL("../../queries/pal.scm", import.meta.url),
  environmentReads: new URL("../../queries/environment.scm", import.meta.url),
  mains: new URL("../../queries/mains.scm", import.meta.url),
  layout: {
    // One comment node for `//` and `/* */`.
    comments: ["comment"],
    // A block's statements are a statement_list inside it. A comment before the first statement sits in the block
    // beside that list, which core reads as the list's own (the rule it applies to Python's block comments).
    blocks: ["source_file", "statement_list"],
    clauses: ["expression_case", "default_case", "type_case", "communication_case"],
    functions: ["function_declaration", "method_declaration", "func_literal"],
    // A file-wide marker may sit after the package clause.
    isPreamble: (node) => node.type === "package_clause",
  },
  // A Go package is its folder: a package-level name is seen in every file of it, and an import names the folder.
  moduleScope: "directory",
  // A PAL module path names a file.
  moduleFiles: ["{path}.go"],
  exactModuleExtensions: [".go"],
  importCandidates,
  importAliases,
  // An unaliased import binds the package's name, by convention its path's last element (`net/http` binds `http`).
  importLocal,
  // A Go import names a package, never a name defined in one: no imported name is a module of its own.
  importedModule: () => null,
  // Code reaches an imported package by its bound name, never by its path (`net/http.Get` is no Go).
  modulesByPath: false,
  // A struct, an interface and any other named type (`type Prices []int`) own the methods declared for them.
  memberKinds: ["class", "interface", "type"],
  // Go has no word for a method's own type.
  selfTypes: [],
  builtins: [...PREDECLARED_TYPES, ...PREDECLARED_FUNCTIONS, "true", "false", "iota", "nil", "map", "slice", "chan"],
  // Go names its receiver per method (`s`, `st`, `o`), by `@param.receiver`: no word is a receiver in every method.
  receivers: [],
  typeNames,
  // The language's own types: a member is never called on them (Go's maps, slices and channels have no methods).
  builtinTypes: ["map", "slice", "chan", "string", "int", "bool", "byte", "rune", "float64"],
  literalTypes: { map_type: "map", slice_type: "slice" },
  // Nodes whose body runs on some paths only.
  branches: {
    someNodes: ["expression_case", "default_case", "type_case", "communication_case", "for_statement", "select_statement", "go_statement", "defer_statement"],
    guardedNodes: ["if_statement"],
    conditionField: "condition",
  },
  testNesting: "any",
  // `go test -run 'TestMux/subtest'`: a subtest's name is its parent's, `/` and its title.
  testSeparator: "/",
  // `go test` writes a space in a subtest's title as `_` in the test's name (`TestMux/sub title` runs as
  // `TestMux/sub_title`, its report says so): the id and the runner's name hold that spelling, the title as written.
  testId: { separator: "/", rewrite: [{ pattern: String.raw`\s`, with: "_" }] },
  runnerName: ["/"],
  // How Go is written.
  identifier: String.raw`[\p{L}_][\p{L}\p{N}_]*`,
  memberAccess: [],
  // Go writes no mark before a parameter's name (`rest ...T` puts it on the type).
  parameterMarks: "^(?!)",
  call: { open: "(", close: ")" },
  typeArguments: ["["],
  blockOpeners: ["{"],
  moduleSeparators: ["/"],
  packageOf,
  formatSignature,
  operators: { "&&": "and", "||": "or", "!": "not", "<": "lt", "<=": "le", ">": "gt", ">=": "ge", "==": "eq", "!=": "ne" },
  numberLiteral: {
    pattern: String.raw`(?<![\w.])(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)(?![\w.])`,
    value: numberValue,
  },
  // An interpreted string "…" (a `\` escapes) or a raw string in backticks; Go puts no value inside a literal.
  stringLiteral: {
    pattern: String.raw`^(?<q>["\x60])(?<text>.*)\k<q>$`,
    // No literal form puts a value inside it.
    interpolated: "^(?!)",
    inline: String.raw`(?<q>["\x60])(?<text>(?:\\.|(?!\k<q>).)*)\k<q>`,
  },
  // A test asserts through testing.T: t.Error, t.Errorf, t.Fatal, t.Fatalf (and testify's assert / require).
  assertions: String.raw`\bt\.(?:Error|Errorf|Fatal|Fatalf|Fail|FailNow)\(|\b(?:assert|require)\.[A-Z]`,
  // A test holds a refusal that names no class when it checks an error came back.
  refusalAssertion: String.raw`\berr\s*==\s*nil\b|\berrors\.Is\(|\b(?:assert|require)\.(?:Error|ErrorIs|Panics)\(`,
  // An HTTP status in a test is no intent's number.
  incidentalNumbers: [String.raw`\.Code\s*[!=]=\s*\d`, String.raw`StatusCode\s*[!=]=\s*\d`, String.raw`WriteHeader\(\s*\d`],
  // A call that leaves the process, by the package imported.
  effects: { database: ["database/sql"], email: ["net/smtp"], process: ["os/exec"] },
  // `go.mod` is a manifest of its own format: the module path is the package's name, its requires what it depends on.
  manifests: [{ file: "go.mod", read: readGoMod }],
  // A module's `go.mod` and its checksums (`go.sum`, `go.work.sum`): no code.
  nonCodeExtensions: [".mod", ".sum"],
  // The forms of code the conformance kit asks for that Go does not have: a parameter's default, visibility written
  // apart from a name's case, a field's initial value, an import of one name, a union as a value's type, two mains in
  // one file, an else on its own line, a decorator, a statement at package level, a raise.
  lacks: ["parameterDefaults", "visibilityMarks", "fieldValues", "namedImports", "unionTypes", "severalMains", "clauseOnOwnLine",
    "decorators", "moduleStatements", "raise"],
  topic: TOPIC,
};

export default go;
