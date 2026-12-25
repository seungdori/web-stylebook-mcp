import type { PageKind } from '../recommendation/page-roles.js';

/**
 * What decides the layout of a page. The style never does: until 0.26 each style carried the layout of its page on the
 * website, so three different products in one style came out as the same page with other words in it.
 */
export const LAYOUT_RULE =
  'The scene fills the first screen and decides what goes where, and what a visitor must know finds its place inside it. A task with several steps, such as booking, starts there with one control and opens or follows below.';

/** The same rule for a page that shows something, a page people work on and a page people read. */
export const LAYOUT_FOR_KIND: Readonly<Record<PageKind, string>> = {
  present: LAYOUT_RULE,
  operate: 'People work on this page, so the scene is the work itself: what needs attention now and the controls that deal with it. The mood lives in its colors, type, lines and states.',
  read: 'People read this page, so the text is the scene. The mood lives in its type, its ground and the figures inside it.',
};
