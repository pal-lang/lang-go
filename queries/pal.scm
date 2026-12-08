; PAL queries for tree-sitter-go 0.25.0. Node types and fields are the grammar's (src/node-types.json).

; ---------------------------------------------------------------------------------------------------------------
; Declarations.
; A function. A method (`func (s *Store) Get(...)`) is declared outside its type: `@owner` names its type from the
; receiver's (without pointer or type arguments), and `@param.receiver` the name its receiver goes by.
(function_declaration name: (identifier) @name) @definition.function
(method_declaration name: (field_identifier) @name) @definition.method
(method_declaration receiver: (parameter_list (parameter_declaration type: [
  (type_identifier) @owner
  (pointer_type (type_identifier) @owner)
  (generic_type type: (type_identifier) @owner)
  (pointer_type (generic_type type: (type_identifier) @owner))
  (parenthesized_type (type_identifier) @owner)
  (parenthesized_type (pointer_type (type_identifier) @owner))
])) name: (field_identifier) @name)
(method_declaration receiver: (parameter_list (parameter_declaration name: (identifier) @param.receiver)) name: (field_identifier) @name)

; A type: a struct is a class, an interface an interface, any other named type (`type Prices []int`,
; `type ID = string`) a type. Each type_spec is its own symbol; a declaration holding one spec widens its range over
; the `type` keyword.
(type_spec name: (type_identifier) @name type: (struct_type)) @definition.class
(type_spec name: (type_identifier) @name type: (interface_type)) @definition.interface
(type_spec name: (type_identifier) @name type: [(type_identifier) (qualified_type) (pointer_type) (slice_type) (array_type)
  (map_type) (channel_type) (function_type) (generic_type) (parenthesized_type) (negated_type)]) @definition.type
(type_alias name: (type_identifier) @name) @definition.type
(type_declaration . [(type_spec name: (type_identifier) @name) (type_alias name: (type_identifier) @name)] .) @definition

; A struct's embedded type is the closest Go has to a base (its methods are promoted); an interface's embedded
; interface the same.
(type_spec name: (type_identifier) @name type: (struct_type (field_declaration_list
  (field_declaration !name type: [(type_identifier) (qualified_type) (pointer_type) (generic_type)] @base))))
(type_spec name: (type_identifier) @name type: (interface_type (type_elem [(type_identifier) (qualified_type) (generic_type)] @base)))

; A struct's fields, with their written type; an interface's methods.
(field_declaration name: (field_identifier) @name) @definition.field
(field_declaration name: (field_identifier) @name type: (_) @return.type)
(method_elem name: (field_identifier) @name) @definition.method
(method_elem name: (field_identifier) @name result: (_) @return.type)
(method_elem name: (field_identifier) @name parameters: (parameter_list (parameter_declaration name: (identifier) @param.name type: (_) @param.type)))
(method_elem name: (field_identifier) @name parameters: (parameter_list (variadic_parameter_declaration name: (identifier) @param.name type: (_) @param.type) @param.rest))

; Package-level constants and variables, with their value when the spec names one value.
(const_spec name: (identifier) @name) @definition.variable
(var_spec name: (identifier) @name) @definition.variable
(const_spec . name: (identifier) @name . value: (expression_list . (_) @value .))
(var_spec . name: (identifier) @name . value: (expression_list . (_) @value .))
(var_spec . name: (identifier) @name . type: (_) . value: (expression_list . (_) @value .))
(const_spec . name: (identifier) @name . type: (_) . value: (expression_list . (_) @value .))
(const_declaration . (const_spec name: (identifier) @name) .) @definition
(var_declaration . (var_spec name: (identifier) @name) .) @definition

; A function literal bound to a name (`validate := func(email string) error {…}`): a routine of that name.
(short_var_declaration left: (expression_list . (identifier) @name .) right: (expression_list . (func_literal) .)) @definition.function
(var_spec . name: (identifier) @name . value: (expression_list . (func_literal) .)) @definition.function

; Visibility: Go exports a name that starts with an upper-case letter.
(function_declaration name: (identifier) @name @public (#match? @name "^[A-Z]"))
(function_declaration name: (identifier) @name @private (#not-match? @name "^[A-Z]"))
(method_declaration name: (field_identifier) @name @public (#match? @name "^[A-Z]"))
(method_declaration name: (field_identifier) @name @private (#not-match? @name "^[A-Z]"))
(method_elem name: (field_identifier) @name @public (#match? @name "^[A-Z]"))
(method_elem name: (field_identifier) @name @private (#not-match? @name "^[A-Z]"))
(type_spec name: (type_identifier) @name @public (#match? @name "^[A-Z]"))
(type_spec name: (type_identifier) @name @private (#not-match? @name "^[A-Z]"))
(type_alias name: (type_identifier) @name @public (#match? @name "^[A-Z]"))
(type_alias name: (type_identifier) @name @private (#not-match? @name "^[A-Z]"))
(field_declaration name: (field_identifier) @name @public (#match? @name "^[A-Z]"))
(field_declaration name: (field_identifier) @name @private (#not-match? @name "^[A-Z]"))
(const_spec name: (identifier) @name @public (#match? @name "^[A-Z]"))
(const_spec name: (identifier) @name @private (#not-match? @name "^[A-Z]"))
(var_spec name: (identifier) @name @public (#match? @name "^[A-Z]"))
(var_spec name: (identifier) @name @private (#not-match? @name "^[A-Z]"))

; Parameters (the receiver is not one: it is reported as a local of the method, below), each name with its written
; type; `rest ...T` is a rest parameter. Go writes no default.
(function_declaration name: (identifier) @name parameters: (parameter_list (parameter_declaration name: (identifier) @param.name type: (_) @param.type)))
(function_declaration name: (identifier) @name parameters: (parameter_list (variadic_parameter_declaration name: (identifier) @param.name type: (_) @param.type) @param.rest))
(method_declaration name: (field_identifier) @name parameters: (parameter_list (parameter_declaration name: (identifier) @param.name type: (_) @param.type)))
(method_declaration name: (field_identifier) @name parameters: (parameter_list (variadic_parameter_declaration name: (identifier) @param.name type: (_) @param.type) @param.rest))
(short_var_declaration left: (expression_list . (identifier) @name .) right: (expression_list . (func_literal parameters: (parameter_list (parameter_declaration name: (identifier) @param.name type: (_) @param.type))) .))
(short_var_declaration left: (expression_list . (identifier) @name .) right: (expression_list . (func_literal parameters: (parameter_list (variadic_parameter_declaration name: (identifier) @param.name type: (_) @param.type) @param.rest)) .))

; Type parameters (`func Map[T any](…)`).
(function_declaration name: (identifier) @name type_parameters: (type_parameter_list (type_parameter_declaration name: (identifier) @type.parameter)))

; Return types as written (one type, or a parenthesized list `(*Store, error)`), and returns with a value.
(function_declaration name: (identifier) @name result: (_) @return.type)
(method_declaration name: (field_identifier) @name result: (_) @return.type)
(short_var_declaration left: (expression_list . (identifier) @name .) right: (expression_list . (func_literal result: (_) @return.type) .))
(return_statement (expression_list) @return.value)
; A routine defined inside, returned by its name (`return check`).
(return_statement (expression_list . (identifier) @return.routine .))

; ---------------------------------------------------------------------------------------------------------------
; Names where code reads them: not a selector's field, not a struct literal's key, not a declared name.
(argument_list (identifier) @reference.name)
(expression_list (identifier) @reference.name)
(binary_expression left: (identifier) @reference.name)
(binary_expression right: (identifier) @reference.name)
(unary_expression operand: (identifier) @reference.name)
(selector_expression operand: (identifier) @reference.name)
(index_expression operand: (identifier) @reference.name)
(index_expression index: (identifier) @reference.name)
(slice_expression operand: (identifier) @reference.name)
(type_assertion_expression operand: (identifier) @reference.name)
(parenthesized_expression (identifier) @reference.name)
(keyed_element value: (literal_element (identifier) @reference.name))
(literal_value (literal_element (identifier) @reference.name))
(call_expression function: (identifier) @reference.name)
(if_statement condition: (identifier) @reference.name)
(for_statement (identifier) @reference.name)
(range_clause right: (identifier) @reference.name)
(expression_switch_statement value: (identifier) @reference.name)
(type_switch_statement value: (identifier) @reference.name)
(send_statement channel: (identifier) @reference.name)
(send_statement value: (identifier) @reference.name)
(inc_statement (identifier) @reference.name)
(dec_statement (identifier) @reference.name)

; Calls, with every argument: a plain name or a dotted one (`s.save(…)`, `orders.Place(…)`, `o.Lines.Add(…)`).
(call_expression function: (identifier) @reference.call arguments: (argument_list (_)* @reference.argument))
(call_expression function: (selector_expression) @reference.call arguments: (argument_list (_)* @reference.argument))
; A method called on what a call returns (`NewMux().Use(…)`): `NewMux.Use`, marked as on a result.
(call_expression function: (selector_expression operand: (call_expression function: [(identifier) (selector_expression)] @reference.receiver) @reference.result
  field: (field_identifier) @reference.call) arguments: (argument_list (_)* @reference.argument))
; A struct built in place (`Store{…}`, `&Order{…}`): a use of the type, said as a call of it.
(composite_literal type: [(type_identifier) (qualified_type)] @reference.call)
; A dotted name read without a call (`o.Lines`, `http.StatusOK`).
(selector_expression operand: [(identifier) (selector_expression)]) @reference.access

; Names in written types: parameters, results, fields, locals, and inside a generic's arguments.
(parameter_declaration type: [(type_identifier) (qualified_type)] @reference.type)
(parameter_declaration type: (pointer_type [(type_identifier) (qualified_type)] @reference.type))
(variadic_parameter_declaration type: [(type_identifier) (qualified_type)] @reference.type)
(function_declaration result: [(type_identifier) (qualified_type)] @reference.type)
(method_declaration result: [(type_identifier) (qualified_type)] @reference.type)
(function_declaration result: (pointer_type [(type_identifier) (qualified_type)] @reference.type))
(method_declaration result: (pointer_type [(type_identifier) (qualified_type)] @reference.type))
(field_declaration type: [(type_identifier) (qualified_type)] @reference.type)
(field_declaration type: (pointer_type [(type_identifier) (qualified_type)] @reference.type))
(type_arguments (type_elem [(type_identifier) (qualified_type)] @reference.type))
(var_spec type: [(type_identifier) (qualified_type)] @reference.type)

; ---------------------------------------------------------------------------------------------------------------
; Imports: the path as written (inside its quotes) and the name it binds when written (`m "net/mail"`). Go binds an
; unaliased import by the imported package's own name (most often the path's last element): no node holds it.
(import_spec name: (package_identifier) @import.local path: (interpreted_string_literal (interpreted_string_literal_content) @import.module)) @import
(import_spec !name path: (interpreted_string_literal (interpreted_string_literal_content) @import.module)) @import
; `. "strings"` puts the package's names in the file's scope: a wildcard. `_ "embed"` binds nothing (kept as `_`).
(import_spec name: (dot) @import.wildcard path: (interpreted_string_literal (interpreted_string_literal_content) @import.module)) @import
(import_spec name: (blank_identifier) @import.local path: (interpreted_string_literal (interpreted_string_literal_content) @import.module)) @import

; ---------------------------------------------------------------------------------------------------------------
; Tests (in `_test.go` files): `TestX`, `BenchmarkX`, `FuzzX` and `ExampleX` functions; a subtest
; `t.Run("title", func(t *testing.T) {…})` with a literal title. A test function holding subtests directly is their group.
((function_declaration name: (identifier) @test.title) @test.unit (#match? @test.title "^(Test|Benchmark|Fuzz|Example)([^a-z]|$)"))
((function_declaration name: (identifier) @test.title
  body: (block (statement_list (expression_statement (call_expression function: (selector_expression field: (field_identifier) @_run)
    arguments: (argument_list . [(interpreted_string_literal) (raw_string_literal)] . (func_literal))))))) @test.group
 (#eq? @_run "Run") (#match? @test.title "^(Test|Benchmark|Fuzz)([^a-z]|$)"))
((call_expression function: (selector_expression field: (field_identifier) @_run)
  arguments: (argument_list . [(interpreted_string_literal) (raw_string_literal)] @test.title . (func_literal))) @test.unit
 (#eq? @_run "Run"))

; ---------------------------------------------------------------------------------------------------------------
; Refusals. Go refuses by returning an error value, or aborts with panic, os.Exit or log.Fatal / log.Panic.
; An error value returned: a `return` whose last value names an error as written (`err`, `errFoo`, `ErrNotFound`,
; `pkg.ErrX`, `errors.New(…)`, `fmt.Errorf(…)`, `errors.Join(…)`). A returned name is read by its spelling, never typed.
((return_statement (expression_list (_) @_last .)) @refusal
 (#match? @_last "^(err[A-Za-z0-9_]*|Err[A-Za-z0-9_]*|[A-Za-z_][A-Za-z0-9_]*\\.Err[A-Za-z0-9_]*|errors\\.(New|Join)\\(|fmt\\.Errorf\\()")
 (#set! refusal.kind "value"))
((call_expression function: (identifier) @_f) @refusal (#eq? @_f "panic") (#set! refusal.kind "abort"))
((call_expression function: (selector_expression operand: (identifier) @_p field: (field_identifier) @_f)) @refusal
 (#eq? @_p "os") (#eq? @_f "Exit") (#set! refusal.kind "abort"))
((call_expression function: (selector_expression operand: (identifier) @_p field: (field_identifier) @_f)) @refusal
 (#eq? @_p "log") (#match? @_f "^(Fatal|Fatalf|Fatalln|Panic|Panicf|Panicln)$") (#set! refusal.kind "abort"))

; ---------------------------------------------------------------------------------------------------------------
; Locals and what they hold as written.
; A method's receiver (`func (s *Store) …`): a name written with its type, so a call through it is a call of that type's
; method. Go names its receiver per method; core's `receivers` is one list of words, so `@param.receiver` names it.
(method_declaration receiver: (parameter_list (parameter_declaration name: (identifier) @local.name type: (_) @local.annotation)))
; `var admin Admin`: a local written with its type.
(var_spec name: (identifier) @local.name type: (_) @local.annotation)
; `o := NewOrder()`: what the callee's written return type names.
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . (call_expression function: [(identifier) (selector_expression)] @local.type) .))
; `s := &Store{…}`, `u := User{}`: an instance of the type built.
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . (composite_literal type: [(type_identifier) (qualified_type)] @local.class) .))
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . (unary_expression operand: (composite_literal type: [(type_identifier) (qualified_type)] @local.class)) .))
; `cache := map[string]int{}`: a literal of the language's own type (literalTypes).
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . (composite_literal type: [(map_type) (slice_type)] @local.literal) .))
; Any other single binding: bound there, to a value PAL cannot type.
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . (_) @local.value .))
; An attribute of the receiver set in a method (`s.client = User{}`).
(assignment_statement left: (expression_list . (selector_expression operand: (identifier)) @local.name .) right: (expression_list . (composite_literal type: [(type_identifier) (qualified_type)] @local.class) .))
(assignment_statement left: (expression_list . (selector_expression operand: (identifier)) @local.name .) right: (expression_list . (unary_expression operand: (composite_literal type: [(type_identifier) (qualified_type)] @local.class)) .))
(assignment_statement left: (expression_list . (selector_expression operand: (identifier)) @local.name .) right: (expression_list . (call_expression function: [(identifier) (selector_expression)] @local.type) .))

; A name bound once to a literal (`const ADMIN = "admin"`, `plain := "/home"`).
(short_var_declaration left: (expression_list . (identifier) @local.name .) right: (expression_list . [(interpreted_string_literal) (raw_string_literal) (int_literal) (float_literal) (true) (false)] @local.text .))
(const_spec . name: (identifier) @local.name . value: (expression_list . [(interpreted_string_literal) (raw_string_literal) (int_literal) (float_literal) (true) (false)] @local.text .))
(var_spec . name: (identifier) @local.name . value: (expression_list . [(interpreted_string_literal) (raw_string_literal) (int_literal) (float_literal) (true) (false)] @local.text .))
; Every other way a name is bound: `=` and `op=` on a plain name, several names at once, a loop's variables, `x++`.
(assignment_statement left: (expression_list (identifier) @local.bound))
(short_var_declaration left: (expression_list (identifier) @local.bound (identifier)))
(short_var_declaration left: (expression_list (identifier) (identifier) @local.bound))
(range_clause left: (expression_list (identifier) @local.bound))
(inc_statement (identifier) @local.bound)
(dec_statement (identifier) @local.bound)
(var_spec name: (identifier) @local.bound !value)

; ---------------------------------------------------------------------------------------------------------------
; Conditions and what they enclose: `if` (its else block is the other branch), `for` with a condition; switch cases.
(if_statement consequence: (block) @condition.body) @condition
(if_statement consequence: (block) @condition.body alternative: (block) @condition.else) @condition
(for_statement [(identifier) (binary_expression) (unary_expression) (call_expression) (selector_expression) (parenthesized_expression)] body: (block) @condition.body) @condition
(for_statement (for_clause condition: (_)) body: (block) @condition.body) @condition
; A value a routine returns: a condition when its operators give it a shape.
(return_statement (expression_list . (_) @condition.return .))

; A write to a field path (`o.paid = true`, `s.total += …`).
(assignment_statement left: (expression_list (selector_expression) @write))
(inc_statement (selector_expression) @write)
(dec_statement (selector_expression) @write)
