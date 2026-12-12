// Christmas theme switch. On until the end of 6 January 2027 (visitor's clock), then the normal
// site returns without a deploy. How to remove the theme is at the end of
// docs/superpowers/specs/2026-12-12-christmas-theme-design.md.
const END = new Date(2027, 0, 7);

export const isChristmas = (now = new Date()) => now < END;

export const xmas = isChristmas();
