export function parse(mode, raw, id) {
  const [good, bad, ...extra] = mode === "pick" ? raw.split("/") : [raw];
  const rows = good.split(",");
  const paired = mode === "pair" || mode === "dial";
  const names = paired ? rows.map((r) => r.split("=")[0]) : [];
  const answer = paired
    ? rows.map((r) => r.split("=")[1])
    : mode === "switch"
      ? [...raw]
      : rows;
  const options = mode === "pick" ? [...answer, ...bad.split(",")] : answer;
  if (
    !["pair", "dial", "order", "switch", "pick"].includes(mode) ||
    extra.length ||
    answer.length < 2 ||
    options.some((x) => !x) ||
    names.some((x) => !x) ||
    new Set(names).size !== names.length ||
    (["pick", "pair", "order"].includes(mode) &&
      new Set(options).size !== options.length) ||
    (paired && rows.some((r) => r.split("=").length !== 2)) ||
    (mode === "dial" && answer.some((x) => !/^\d+$/.test(x) || +x > 255)) ||
    (mode === "switch" && !/^[01]{4,8}$/.test(raw))
  )
    throw Error(id + " invalid " + raw);
  return { mode, names, answer, options };
}
export function grade(m, values) {
  if (
    !Array.isArray(values) ||
    values.length !== m.answer.length ||
    values.some((v) => typeof v !== "string")
  )
    return false;
  return m.mode === "pick"
    ? m.answer.every((value) => values.includes(value))
    : m.answer.every((value, i) => value === values[i]);
}
