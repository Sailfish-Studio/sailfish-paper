// Loaded by vitest before every test file.
//
// The Paper.js runtime (vendor/paper-full.js) expects a browser-like `self`
// at module evaluation time. It only talks to the DOM for the 2D canvas
// context probe that happens when the first `PaperScope` is constructed, so a
// jsdom window with a stubbed canvas context is enough for the tests.
import {JSDOM} from 'jsdom';

const {window} = new JSDOM('<!DOCTYPE html><html><body></body></html>');

function createStubContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const noop = (): void => undefined;
    const context = {
        canvas,
        save: noop,
        restore: noop,
        scale: noop,
        rotate: noop,
        translate: noop,
        transform: noop,
        setTransform: noop,
        resetTransform: noop,
        clearRect: noop,
        fillRect: noop,
        strokeRect: noop,
        beginPath: noop,
        closePath: noop,
        moveTo: noop,
        lineTo: noop,
        bezierCurveTo: noop,
        quadraticCurveTo: noop,
        arc: noop,
        rect: noop,
        fill: noop,
        stroke: noop,
        clip: noop,
        drawImage: noop,
        setLineDash: noop,
        getLineDash: () => [] as number[],
        createLinearGradient: () => ({addColorStop: noop}),
        createRadialGradient: () => ({addColorStop: noop}),
        createPattern: () => null,
        getImageData: (_x: number, _y: number, w: number, h: number) => ({
            data: new Uint8ClampedArray(Math.max(1, w) * Math.max(1, h) * 4),
            width: w,
            height: h
        }),
        putImageData: noop,
        measureText: () => ({width: 0})
    };

    return context as unknown as CanvasRenderingContext2D;
}

const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();

// jsdom has no canvas implementation; give every canvas element a no-op 2D
// context. Paper.js never rasterises during these tests, it only reads a few
// feature flags from the context.
window.HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    _contextId: string
): CanvasRenderingContext2D {
    let context = contexts.get(this);
    if (!context) {
        context = createStubContext(this);
        contexts.set(this, context);
    }
    return context;
} as typeof window.HTMLCanvasElement.prototype.getContext;

// Paper.js looks up `self` as a global. Hand it the jsdom window so the
// vendored runtime can initialise without touching the ambient Node globals.
(globalThis as Record<string, unknown>).self = window;
// Expose the jsdom document as a global for tests that need to create canvas
// elements (paper.js itself reads `document` through `self`).
(globalThis as Record<string, unknown>).document = window.document;
