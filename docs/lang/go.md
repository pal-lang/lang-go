# lang/go: PAL in Go

What each PAL declaration and stage kind is in Go. Markers use `//`.
Opt-in Go adapter: install it with pal-cli plugin add lang <its folder or tarball>.

| PAL | In Go |
| --- | --- |
| `routine` | a function; a method (`func (s *Store) Get` is `Store.Get`); a named func literal |
| `async routine` | no async: not checked |
| `class` | a struct type (its embedded types are its bases), or another named type with methods |
| `data` | a struct type |
| `enum` | none: a typed constant group is a set of constants |
| `protocol` | an interface type |
| constant | a package-level `const` or `var` |

| Stage kind | Resolves to |
| --- | --- |
| `&name` | the region between `// pal-anchor: name` markers in the mapped function |
| `name` | a function or name of the package: the covered file or another file of its folder |
| `::name` | an imported name, or a symbol of another file of the source |
| `scope::name` | a routine: its locals; a type: its methods in its folder; a package: its folder |
| `value.member` | a member of a parameter, an assigned name, a receiver or a field |

Test units: `TestX`, `BenchmarkX`, `FuzzX`, `ExampleX` functions in `_test.go`
files, and `t.Run("title", …)` subtests with a literal title. A test function
that holds subtests is their group: ids join with `/`, as `go test -run` does.
Refusals: a returned error value (`return nil, err`, `return ErrX`,
`errors.New`, `fmt.Errorf`), and aborts (`panic`, `os.Exit`, `log.Fatal`).

A package is its folder: its files see each other's names, and a method declared
in another file than its type is the type's (PAL writes it under `class Type` in
that file's PAL file). An import binds its path's last element (`net/http` is
`http`, a `/vN` skipped), not the name in the package's own `package` clause.
Not read: go.mod as a manifest; types the code does not write; test ids keep a
subtest title's spaces (`go test` writes `_`).

RIGHT
```go
func (s *Store) Put(key string, value int) {
	// pal-intent: put_once a key is stored once
	s.save(key, value)
}
```

WRONG
```go
func (s *Store) Put(key string, value int) {
	s.save(key, value) // pal-intent: put_once
}
```
