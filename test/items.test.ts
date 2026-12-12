import {describe, expect, test} from 'vitest';
import {createPath, createScope} from './helpers/scope.ts';

describe('Path', () => {
    test('segments are added and bounds are computed', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100]
        ]);
        expect(path.segments.length).toBe(4);
        expect(path.bounds.equals(new scope.Rectangle(0, 0, 100, 100))).toBe(true);
        expect(path.area).toBeCloseTo(10000);
        expect(path.length).toBeCloseTo(400);
    });

    test('closed paths contain their interior', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100]
        ]);
        expect(path.contains(new scope.Point(50, 50))).toBe(true);
        expect(path.contains(new scope.Point(150, 50))).toBe(false);
    });

    test('paths can be moved, scaled and rotated', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10]
        ]);
        path.position = new scope.Point(50, 50);
        expect(path.bounds.center.equals(new scope.Point(50, 50))).toBe(true);

        path.scale(2);
        expect(path.bounds.width).toBeCloseTo(20);

        path.rotate(90);
        expect(path.bounds.width).toBeCloseTo(20);
        expect(path.bounds.height).toBeCloseTo(20);
    });

    test('unclosed path area and length', () => {
        const scope = createScope();
        const path = createPath(
            scope,
            [
                [0, 0],
                [10, 0]
            ],
            false
        );
        expect(path.length).toBeCloseTo(10);
        expect(path.closed).toBe(false);
        path.closed = true;
        expect(path.area).toBe(0);
    });

    test('curve segments expose handles and locations', () => {
        const scope = createScope();
        const path = new scope.Path();
        path.moveTo(new scope.Point(0, 0));
        path.cubicCurveTo(new scope.Point(30, 0), new scope.Point(70, 100), new scope.Point(100, 100));
        expect(path.segments.length).toBe(2);
        expect(path.length).toBeGreaterThan(0);
        const location = path.getLocationAt(path.length / 2);
        expect(location).not.toBeNull();
        expect(location?.point.x).toBeGreaterThan(0);
        expect(path.curves.length).toBe(1);
        const curve = path.curves[0];
        expect(curve?.length).toBeCloseTo(path.length, 3);
    });

    test('flatten subdivides curves in place', () => {
        const scope = createScope();
        const path = new scope.Path();
        path.moveTo(new scope.Point(0, 0));
        path.cubicCurveTo(new scope.Point(30, 0), new scope.Point(70, 100), new scope.Point(100, 100));
        const before = path.segments.length;
        path.flatten(4);
        expect(path.segments.length).toBeGreaterThan(before);
    });
});

describe('CompoundPath / Shape', () => {
    test('compound path combines children', () => {
        const scope = createScope();
        const outer = createPath(scope, [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100]
        ]);
        const inner = createPath(scope, [
            [25, 75],
            [75, 75],
            [75, 25],
            [25, 25]
        ]);
        const compound = new scope.CompoundPath({children: [outer, inner]});
        expect(compound.children.length).toBe(2);
        expect(compound.area).toBeCloseTo(10000 - 2500, 0);
        expect(compound.contains(new scope.Point(50, 50))).toBe(false);
    });

    test('shape creates a rectangle path', () => {
        const scope = createScope();
        const shape = new scope.Shape.Rectangle(new scope.Rectangle(0, 0, 40, 20));
        expect(shape.bounds.width).toBeCloseTo(40);
        expect(shape.bounds.height).toBeCloseTo(20);
    });
});

describe('Group / Layer / Project', () => {
    test('items are inserted into the active layer', () => {
        const scope = createScope();
        expect(scope.project.activeLayer.children.length).toBe(0);
        const path = createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10]
        ]);
        expect(scope.project.activeLayer.children.length).toBe(1);
        path.remove();
        expect(scope.project.activeLayer.children.length).toBe(0);
    });

    test('groups transform their children', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10]
        ]);
        const group = new scope.Group([path]);
        group.position = new scope.Point(100, 100);
        expect(group.bounds.center.equals(new scope.Point(100, 100))).toBe(true);
        group.scale(2);
        expect(group.children[0]?.bounds.width).toBeCloseTo(20);
    });

    test('layers', () => {
        const scope = createScope();
        const layer = new scope.Layer({insert: true});
        expect(scope.project.layers.length).toBe(1);
        layer.name = 'paint';
        expect(layer.name).toBe('paint');
        layer.activate();
        expect(scope.project.activeLayer).toBe(layer);
        expect(scope.project.layers.length).toBe(1);
    });

    test('items can be searched and hit tested', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [100, 0],
            [100, 100],
            [0, 100]
        ]);
        path.name = 'square';
        path.fillColor = new scope.Color('red');

        const found = scope.project.getItem({name: 'square'});
        expect(found).toBe(path);

        const hit = scope.project.hitTest(new scope.Point(50, 50));
        expect(hit).not.toBeNull();
        expect(hit?.item).toBe(path);
    });

    test('data can be attached to items', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [10, 0]
        ]);
        path.data = {isPaintingLayer: true};
        expect(path.data.isPaintingLayer).toBe(true);
    });
});

describe('Style', () => {
    test('fill, stroke and dash', () => {
        const scope = createScope();
        const path = createPath(scope, [
            [0, 0],
            [10, 0],
            [10, 10]
        ]);
        path.fillColor = new scope.Color('#0000ff');
        path.strokeColor = new scope.Color('#000000');
        path.strokeWidth = 2;
        path.dashArray = [4, 2];
        path.opacity = 0.5;
        expect(path.fillColor?.toCSS(true)).toBe('#0000ff');
        expect(path.strokeColor?.toCSS(true)).toBe('#000000');
        expect(path.strokeWidth).toBe(2);
        expect(path.dashArray).toEqual([4, 2]);
        expect(path.opacity).toBe(0.5);
    });

    test('style can be cloned onto another item', () => {
        const scope = createScope();
        const source = createPath(scope, [
            [0, 0],
            [10, 0]
        ]);
        source.strokeColor = new scope.Color('#008000');
        const target = createPath(scope, [
            [0, 10],
            [10, 10]
        ]);
        target.style = source.style;
        expect(target.strokeColor?.toCSS(true)).toBe('#008000');
    });
});
