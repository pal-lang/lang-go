# PAL adapter for Go

Optional adapter for Go source: functions, methods, types, constants, statically visible calls, conditions, refusals, tests, PAL markers and proof tags. It uses the official Tree-sitter Go grammar (tree-sitter-go 0.25.0) with the shared PAL adapter contract.

To use it in a project: run `pal-cli init` once (it writes `pal.toml`, and names the Go code no installed plugin reads), then `pal-cli plugin add lang <this folder or its tarball>`. It is copied into `.pal/plugins/lang/go/`, to commit with the project; relative paths resolve from where you run the command. Review it, run `pal-cli plugin trust lang go`, then run `pal-cli init` again: it proposes the Go sources it finds, or give one with `pal-cli init --source app=.:go`. A tarball is built from PAL's own source with `npm pack -w @pal-lang/lang-go`.

A clone gets the committed folder with the project; review it and run `pal-cli plugin trust lang go` there.

Use `pal-cli docs lang/go` for syntax and test-unit coverage.

## What it reads

- A package is its folder (`moduleScope: "directory"`): a file sees the top-level names of the other files of its folder, a product file those of product files, a test file all of them.
- A method is its receiver's type's (`@owner`), wherever in the folder it is declared; the receiver's name is read per method (`@param.receiver`). A struct, an interface and any other named type own methods (`memberKinds`).
- An import of the project's own module is read through the nearest `go.mod`'s `module` line and binds the imported folder. An unaliased import binds its path's last element (`net/http` binds `http`; a `/vN` element is skipped, a `gopkg.in` `.vN` cut).
- `go.mod` is a manifest (`manifests`, read by the plugin's own `read`): each folder holding one is a package named by its module path, depending on the module paths its `require` lines name (`// indirect` ones too). `go.mod` and `go.sum` are named as formats that hold no code (`nonCodeExtensions`).
- Test units: `TestX`, `BenchmarkX`, `FuzzX` and `ExampleX` functions in `_test.go` files, and `t.Run` subtests with a literal title; a test function holding subtests is their group, ids joined with `/`. A space in a subtest's title is `_` in its id and in the name a runner selects it by, as `go test` writes it (`testId.rewrite`); the title stays as written.
- Refusals: aborts (`panic`, `os.Exit`, `log.Fatal*`, `log.Panic*`) and a returned error value (`return nil, err`, `return ErrX`, `errors.New(...)`, `fmt.Errorf(...)`).

## Not met yet

- `go.mod`'s `go` version and its `replace` and `exclude` lines are not read; a `go.work` file is not read as a workspace.
- A package's name is taken from its import path, not from its `package` clause: a package named otherwise than its folder binds the wrong name. The lang contract gives the plugin no way to read it: `importLocal` receives the import path alone, and no fact lets a file state the name its folder's package is imported by.
- `go test -run` reads its argument as a pattern per `/`-separated part. Whether a subtest whose title holds a pattern's own characters (`.`, `(`, `[`) is selected by the name PAL gives it is not checked: no Go toolchain was on the machine this was written on.
- Refusals by value are partial: a return that passes on a callee's error (`return w.Flush()`) is not seen as one, since nothing written says the callee returns an error; `return n, err` passed through with no guard is listed as one.
- No typed resolution: what a receiver or a variable holds is read from what the code writes (a parameter's type, a composite literal, a callee's written return type), not from Go's type checker. Generics are named, not instantiated; cgo and build tags are not read.

## The conformance kit

`npm run kit` runs it; `npm test` checks its result and prints it. No case fails. The plugin states the forms of code
the kit's fixtures use that Go lacks (`lacks`): a parameter's default, visibility written apart from a name's case, a
field's initial value, an import of one name, a union as a value's type, two mains in one file, an else on its own
line, a decorator, a statement at package level, a raise. The kit skips the 4 cases about such a form, and leaves out
the expectations that need one in 6 others, each case saying which in its name (`symbols/functions`, `symbols/classes`,
`imports`, `references/receivers`, `references/texts`, `references/writes`):

| Case | Skipped: Go lacks |
| --- | --- |
| `references/mains` | two mains in one file: one `main` per package |
| `spans/clause` | an else on its own line: Go writes `} else {` |
| `spans/declaration` | decorators |
| `refusals/raise` | raise: a returned error is a refusal of kind value |

It skips 5 more for optional parts the plugin does not claim (constructors, awaited, branches, signatures, dynamic
access). It leaves no fact to the contract's defaults (`pal-cli plugin show lang go` lists none).

## Grammar

`grammar/go.wasm` and its `LICENSE` are tree-sitter-go 0.25.0's prebuilt `tree-sitter-go.wasm`, committed: the package is not a dependency of this workspace. `npm run build` copies them again from `tree-sitter-go` when that package is installed beside this one, and uses the committed files otherwise.
