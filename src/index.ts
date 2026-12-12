import paper from '../vendor/paper-full.js';

/**
 * The shared Paper.js scope instance. This is the exact object the upstream
 * `paper` package exports: a `PaperScope` with a `project`, `view`, `tool` and
 * all of the Paper.js constructors (`Path`, `Point`, `Color`, ...) attached to
 * it.
 *
 * Public API compatibility note: `@sailfish/paint` imports this package as a
 * default import (`import paper from '@sailfish/paper'`), which is what this
 * module re-exports.
 */
export default paper;

export type PaperScope = typeof paper;
