# Christmas theme

Updated 14 December 2026: no green or red. The palette is the brand's black and cream with gold, silver
and snow white, and the background is a full winter scene.

**Why:** give decacorpus.com a seasonal look without losing the black and cream brand.

## What visitors see

- Background: snow and a few large snowflakes replace the glass shards; still reacts to mouse and scroll.
- A winter night behind the page (`lib/scene.js`): moon, snowy hills, a village and a sleigh that crosses
  every 30 seconds. Gold and silver ornaments hang beside the menu; snow rests on the menu and cards.
- One large frosted silver tree with gold garlands, baubles and gifts. Snow settles on its branches, slides off sideways and drifts
  in a slow wind. On wide screens the hero opens a gap for it; on inner pages and on scroll it is dimmer.
- Lights: a string under the nav pill, one across the top of every page and one above the wordmark.
- Hero: eyebrow reads "Merry Christmas from DecaCorpus"; the full stop in "next." is gold.
- Loader: "Unwrapping what's next..." with a gold bar.
- Footer: snow on the DECACORPUS wordmark and a short holiday wish.
- Gold highlights on buttons, links and the progress bar.

## Rules

- All seven pages. The separate project sites are not touched.
- Runs until the end of 6 January 2027 (visitor's clock), then the normal site returns with no deploy.
- With the theme off, the DOM and styles are the same as before. `prototype.css` stays verbatim.
- Reduced motion: snow and lights are still. Phones get less snow.
- No new dependencies.

## Approaches

1. **Chosen:** an `xmas` class on `<html>` set by one date check, styles in `christmas.css`, snow in `lib/snow.js`. Easy to remove.
2. CSS only: could not replace the canvas shards or change copy.
3. A drop-in snow script: adds a dependency and a second canvas on top of the existing one.

## Plan

1. `lib/season.js`: `isChristmas(now = new Date()): boolean` and `xmas`, with `season.test.js` (`node --test`).
2. `lib/snow.js`: `startSnow(canvas): stop()`, used by `Background`; `lib/tree.js` draws the tree.
3. Conditional markup in `shell.jsx` and `Home.jsx`; styles in `christmas.css`.
4. Check every page at desktop and phone size, with reduced motion, and with the clock after 6 January.

To remove it later: delete `lib/season.js`, `lib/season.test.js`, `lib/snow.js`, `lib/tree.js`, `lib/scene.js`, `components/christmas.jsx`,
`styles/christmas.css` and every use of `xmas`.
