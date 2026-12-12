/// <reference path="./paper-types.d.ts" />

// The actual implementation lives in `paper-full.js`, the ESM build of the
// Paper.js 0.12.7 runtime that this fork is based on. It is shipped as a
// vendored browser script because the upstream build pipeline (gulp + prepro +
// straps) is no longer used or supported.
declare const paperScope: paper.PaperScope;
export default paperScope;
