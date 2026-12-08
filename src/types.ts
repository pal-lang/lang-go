/**
 * How Go writes a type, read for `typeNames`: the types a value declared with it may hold, as dotted names. A pointer
 * `*User` holds a User; a qualified `http.Request` is that dotted name; a generic `Tree[T]` is `Tree`; the language's
 * own containers give their kind (`map[string]int` gives `map`, `[]User` gives `slice`, `chan int` gives `chan`). A type
 * that may hold anything (`any`, `interface{…}`, a function type) gives `null`, as does a result list `(T, error)` or
 * text it cannot read.
 */
const NAME = /^(?:[\p{L}_][\p{L}\p{N}_]*\.)?[\p{L}_][\p{L}\p{N}_]*$/u;

export function typeNames(written: string): readonly string[] | null {
  let text = written.trim();
  while (text.startsWith("*")) text = text.slice(1).trim();
  if (text === "" || text === "any" || text.startsWith("interface") || text.startsWith("func") || text.startsWith("(")) return null;
  if (text.startsWith("map[")) return ["map"];
  if (text.startsWith("[]") || /^\[[^\]]*\]/.test(text)) return ["slice"];
  if (text.startsWith("chan") || text.startsWith("<-chan")) return ["chan"];
  const bracket = text.indexOf("[");
  if (bracket > 0) text = text.slice(0, bracket);
  return NAME.test(text) ? [text] : null;
}
