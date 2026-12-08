; A program main: `func main()` in package main, which the runtime runs. Go has one per package.
((source_file (package_clause (package_identifier) @_package)
   (function_declaration name: (identifier) @main.handler) @main)
 (#eq? @_package "main") (#eq? @main.handler "main"))
