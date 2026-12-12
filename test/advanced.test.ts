import {describe, expect, test} from 'vitest';
import paper from '../src/index.ts';
import type {PaperPath} from './helpers/scope.ts';
import {createPath, createScope} from './helpers/scope.ts';

/** Boolean operations return PathItem; narrow to the concrete class for area. */
function areaOf(item: paper.PathItem): number {
    if (item instanceof paper.Path || item instanceof paper.CompoundPath) {
        return item.area;
    }
    throw new Error('boolean operation did not return a path');
}


describe('PathItem boolean operations', () => {
    function makeSquare(scope: paper.PaperScope, x: number, y: number): paper.Path {
        return createPath(scope, [
            [x, y],
            [x + 50, y],
            [x + 50, y + 50],
            [x, y + 50]
        ]);
    }

    test('unite merges overlapping paths', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const b = makeSquare(scope, 25, 0);
        const united = a.unite(b);
        expect(areaOf(united)).toBeCloseTo(50 * 75, 0);
        expect(united.bounds.width).toBeCloseTo(75);
        expect(united.bounds.height).toBeCloseTo(50);
    });

    test('intersect keeps the overlapping area', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const b = makeSquare(scope, 25, 0);
        const intersection = a.intersect(b);
        expect(areaOf(intersection)).toBeCloseTo(25 * 50, 0);
    });

    test('subtract removes the other path', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const b = makeSquare(scope, 25, 0);
        const subtracted = a.subtract(b);
        expect(areaOf(subtracted)).toBeCloseTo(25 * 50, 0);
    });

    test('exclude returns the symmetric difference', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const b = makeSquare(scope, 25, 0);
        const excluded = a.exclude(b);
        expect(excluded.bounds.width).toBeCloseTo(75);
        expect(excluded.bounds.height).toBeCloseTo(50);
        expect(excluded.children?.length).toBe(2);
    });

    test('divide splits along the outline', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const b = makeSquare(scope, 25, 0);
        const divided = a.divide(b);
        expect((divided as PaperPath).children.length).toBeGreaterThanOrEqual(2);
    });

    test('unite with itself returns the same area', () => {
        const scope = createScope();
        const a = makeSquare(scope, 0, 0);
        const clone = a.clone() as unknown as PaperPath;
        const united = a.unite(clone);
        expect(areaOf(united)).toBeCloseTo(2500, 0);
    });
});

describe('Segment / Curve', () => {
    test('segments expose position and handles', () => {
        const scope = createScope();
        const path = new scope.Path();
        path.moveTo(new scope.Point(0, 0));
        path.cubicCurveTo(new scope.Point(10, 20), new scope.Point(30, 20), new scope.Point(40, 0));
        const segment = path.segments[1];
        expect(segment).toBeDefined();
        expect(segment?.point.equals(new scope.Point(40, 0))).toBe(true);
        // Handles are stored relative to the segment point.
        expect((segment?.point.x ?? 0) + (segment?.handleIn.x ?? 0)).toBeCloseTo(30);
        expect(segment?.handleOut.x).toBeCloseTo(0);
    });

    test('curves can be evaluated at a parameter', () => {
        const scope = createScope();
        const path = new scope.Path();
        path.moveTo(new scope.Point(0, 0));
        path.cubicCurveTo(new scope.Point(0, 50), new scope.Point(100, 50), new scope.Point(100, 0));
        const curve = path.curves[0];
        expect(curve).toBeDefined();
        if (!curve) {
            throw new Error('expected a curve');
        }
        const start = curve.getPointAtTime(0);
        const end = curve.getPointAtTime(1);
        expect(start.equals(new scope.Point(0, 0))).toBe(true);
        expect(end.equals(new scope.Point(100, 0))).toBe(true);
        // The arch is symmetric, so the tangent at the midpoint is horizontal.
        const tangent = curve.getTangentAtTime(0.5);
        expect(Math.abs(tangent.y)).toBeLessThan(1e-6);
        expect(tangent.x).toBeGreaterThan(0);
        expect(curve.length).toBeGreaterThan(100);
    });

    test('segments can be removed and inserted', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [10, 0],
            [20, 0],
            [30, 0]
        ]);
        path.removeSegment(2);
        expect(path.segments.length).toBe(3);
        path.insert(1, new scope.Segment(new scope.Point(5, 5)));
        expect(path.segments.length).toBe(4);
        expect(path.segments[1]?.point.y).toBeCloseTo(5);
    });
});

describe('SVG import / export', () => {
    test('a path can be exported to an SVG string', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [100, 0],
            [100, 100]
        ]);
        path.fillColor = new scope.Color('#ff0000');
        const svg = path.exportSVG({asString: true});
        expect(typeof svg).toBe('string');
        expect(svg).toContain('<path');
        expect(svg).toContain('fill="#ff0000"');
    });

    test('a project can be exported with bounds', () => {
        const scope = createScope();
        createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10]
        ]);
        const svg = scope.project.exportSVG({
            asString: true,
            bounds: new scope.Rectangle(0, 0, 10, 10)
        }) as string;
        expect(svg).toContain('<svg');
        expect(svg).toContain('viewBox="0,0,10,10"');
    });

    test('SVG items can be imported', () => {
        const scope = createScope();
        const svg = '<svg xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="10" height="20"/></svg>';
        const item = scope.project.importSVG(svg, {expandShapes: true});
        expect(item).not.toBeNull();
        expect(item?.bounds.width).toBeCloseTo(10);
        expect(item?.bounds.height).toBeCloseTo(20);
    });
});

describe('Scope / Project / View', () => {
    test('the default scope can set up a project without being mutated', () => {
        const scope = new paper.PaperScope();
        scope.setup(new scope.Size(100, 100));
        expect(scope.project).not.toBeNull();
        expect(scope.view.viewSize.width).toBe(100);
        expect(scope.project.activeLayer).toBeDefined();
    });

    test('view has a size and can be zoomed', () => {
        const scope = createScope(480, 360);
        expect(scope.view.viewSize.width).toBe(480);
        expect(scope.view.viewSize.height).toBe(360);
        scope.view.zoom = 2;
        expect(scope.view.zoom).toBe(2);
        scope.view.center = new scope.Point(10, 20);
        expect(scope.view.center.equals(new scope.Point(10, 20))).toBe(true);
        expect(scope.view.bounds.width).toBeGreaterThan(0);
        scope.view.update();
    });

    test('view renders into a canvas element', () => {
        const scope = new paper.PaperScope();
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 100;
        scope.setup(canvas);
        expect(scope.view.element).toBe(canvas);
        expect(scope.view.viewSize.width).toBe(200);
        const path = new scope.Path();
        path.add(new scope.Point(10, 10));
        path.add(new scope.Point(20, 20));
        scope.view.update();
    });

    test('projects can be cleared', () => {
        const scope = createScope();
        createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10]
        ]);
        expect(scope.project.activeLayer.children.length).toBe(1);
        scope.project.clear();
        expect(scope.project.activeLayer.children.length).toBe(0);
    });

    test('scopes can be activated and projects removed', () => {
        const scope = createScope();
        const project = scope.project;
        scope.activate();
        expect(project).not.toBeNull();
        project.remove();
        expect(paper.projects.includes(project)).toBe(false);
    });
});

describe('Text and Raster items', () => {
    test('point text keeps its content', () => {
        const scope = createScope();
        const text = new scope.PointText({
            point: new scope.Point(10, 20),
            content: 'hello',
            fontSize: 12
        });
        expect(text.content).toBe('hello');
        expect(text.fontSize).toBe(12);
        expect(text.bounds.width).toBeGreaterThanOrEqual(0);
    });

    test('raster wraps a canvas', () => {
        const scope = createScope();
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 16;
        const raster = new scope.Raster(canvas);
        expect(raster.width).toBe(32);
        expect(raster.height).toBe(16);
        expect(raster.canvas).toBe(canvas);
    });
});
