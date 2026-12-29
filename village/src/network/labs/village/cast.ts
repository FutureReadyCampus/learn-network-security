import type { Mission } from "./rules.mjs";

export function storyVariant(m: Mission) {
  const lead = m.story[0].match(/나루|보리/)?.[0] ?? m.story[0];
  return lead.startsWith("나루")
    ? 0
    : lead.startsWith("보리")
      ? 1
      : (lead.charCodeAt(0) || 1) % 5;
}
export function isRabbit(m: Mission) {
  const variant = storyVariant(m);
  return variant !== 1 && variant !== 3;
}
