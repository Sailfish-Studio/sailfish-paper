# @sailfish/paper

Paper.js fork used by the Sailfish Studio paint editor (`@sailfish/paint`).

This package ships the Paper.js runtime as a single vendored ES module
(`vendor/paper-full.js`) plus a TypeScript entry point. The upstream build
pipeline (gulp + prepro + straps + jshint + qunit) has been removed; the
package is consumed directly as TypeScript source by Vite / Bun / Node.

- Upstream: [paper.js](http://paperjs.org/) (MIT), based on v0.12.7
- Runtime changes in this fork: security hardening and bug fixes
- `vendor/paper-full.js` is the Paper.js 0.12.7 browser runtime converted to an
  ES module. Node-only extensions (`exportFrames` / `exportImage` via
  node-canvas) are **not** part of this build; the target is the
  browser/jsdom environment.

## Installing

```sh
bun add @sailfish/paper
```

## Usage

```js
import paper from '@sailfish/paper';

paper.setup(document.createElement('canvas'));

const path = new paper.Path();
path.add(new paper.Point(0, 0));
path.add(new paper.Point(100, 100));
path.strokeColor = new paper.Color('#ff0000');
```

`paper` is a `PaperScope` instance: it exposes `paper.project`, `paper.view`,
`paper.tool` and every Paper.js constructor (`Point`, `Path`, `Group`,
`Color`, ...), exactly like the upstream `paper` package default export.

## Loading outside of a browser

The runtime expects a `self` object with a `document` at module evaluation
time. In Node.js tests, provide a jsdom window before importing the package:

```js
import {JSDOM} from 'jsdom';

const {window} = new JSDOM('<!DOCTYPE html>');
globalThis.self = window;
```

See `test/helpers/setup.ts` for a working jsdom + stubbed 2D canvas context
setup.

## Development

```sh
bun install
bun run typecheck   # tsc --noEmit (strict)
bun run test        # vitest (jsdom + stubbed canvas)
bun run lint        # oxlint
```

Requires Bun 1.4+ / Node.js 20+.
