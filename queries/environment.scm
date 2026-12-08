; Reads of an environment variable by a literal name: os.Getenv("NAME"), os.LookupEnv("NAME").
((call_expression function: (selector_expression operand: (identifier) @_p field: (field_identifier) @_f)
  arguments: (argument_list . (interpreted_string_literal (interpreted_string_literal_content) @env.name))) @env
 (#eq? @_p "os") (#any-of? @_f "Getenv" "LookupEnv"))
