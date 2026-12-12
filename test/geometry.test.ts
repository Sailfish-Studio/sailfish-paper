import {describe, expect, test} from 'vitest';
import paper from '../src/index.ts';

describe('Point / Size / Rectangle', () => {
    test('point arithmetic', () => {
        const a = new paper.Point(3, 4);
        const b = new paper.Point(1, 2);
        expect(a.add(b).equals(new paper.Point(4, 6))).toBe(true);
        expect(a.subtract(b).equals(new paper.Point(2, 2))).toBe(true);
        expect(a.multiply(new paper.Point(2, 2)).equals(new paper.Point(6, 8))).toBe(true);
        expect(a.divide(new paper.Point(2, 2)).equals(new paper.Point(1.5, 2))).toBe(true);
        expect(a.length).toBeCloseTo(5);
        expect(new paper.Point(0, 0).getDistance(a)).toBeCloseTo(5);
    });

    test('point normalisation and rotation', () => {
        const point = new paper.Point(3, 4).normalize();
        expect(point.length).toBeCloseTo(1);
        const rotated = new paper.Point(1, 0).rotate(90, new paper.Point(0, 0));
        expect(rotated.x).toBeCloseTo(0);
        expect(rotated.y).toBeCloseTo(1);
        expect(new paper.Point(10, 0).angle).toBeCloseTo(0);
    });

    test('point helpers and containment', () => {
        const a = new paper.Point(0, 0);
        const b = new paper.Point(10, 20);
        const midpoint = a.add(b.subtract(a).multiply(0.5));
        expect(midpoint.equals(new paper.Point(5, 10))).toBe(true);
        expect(a.isInside(new paper.Rectangle(-1, -1, 2, 2))).toBe(true);
        expect(a.isZero()).toBe(true);
    });

    test('size arithmetic', () => {
        const size = new paper.Size(10, 20);
        expect(size.width).toBe(10);
        expect(size.height).toBe(20);
        expect(size.add(new paper.Size(1, 2)).equals(new paper.Size(11, 22))).toBe(true);
        expect(size.clone().multiply(2).equals(new paper.Size(20, 40))).toBe(true);
        expect(size.isZero()).toBe(false);
    });

    test('rectangle geometry', () => {
        const rect = new paper.Rectangle(10, 20, 100, 50);
        expect(rect.left).toBe(10);
        expect(rect.top).toBe(20);
        expect(rect.right).toBe(110);
        expect(rect.bottom).toBe(70);
        expect(rect.center.equals(new paper.Point(60, 45))).toBe(true);
        expect(rect.contains(new paper.Point(50, 40))).toBe(true);
        expect(rect.contains(new paper.Point(0, 0))).toBe(false);
        expect(rect.area).toBe(5000);
    });

    test('rectangle union / intersection / expansion', () => {
        const a = new paper.Rectangle(0, 0, 10, 10);
        const b = new paper.Rectangle(5, 5, 10, 10);
        expect(a.unite(b).equals(new paper.Rectangle(0, 0, 15, 15))).toBe(true);
        expect(a.intersect(b).equals(new paper.Rectangle(5, 5, 5, 5))).toBe(true);
        expect(a.expand(1).equals(new paper.Rectangle(-0.5, -0.5, 11, 11))).toBe(true);
        expect(a.intersects(b)).toBe(true);
    });
});

describe('Matrix', () => {
    test('translate / scale / rotate', () => {
        const matrix = new paper.Matrix();
        matrix.translate(new paper.Point(10, 20));
        const translated = matrix.transform(new paper.Point(0, 0));
        expect(translated.equals(new paper.Point(10, 20))).toBe(true);

        const scaled = new paper.Matrix().scale(2, new paper.Point(0, 0));
        expect(scaled.transform(new paper.Point(3, 4)).equals(new paper.Point(6, 8))).toBe(true);

        const rotated = new paper.Matrix().rotate(90, new paper.Point(0, 0));
        const result = rotated.transform(new paper.Point(10, 0));
        expect(result.x).toBeCloseTo(0);
        expect(result.y).toBeCloseTo(10);
    });

    test('decomposition and inversion', () => {
        const matrix = new paper.Matrix(2, 0, 0, 2, 10, 20);
        expect(matrix.scaling.x).toBeCloseTo(2);
        expect(matrix.translation.x).toBeCloseTo(10);
        // `invert()` mutates the matrix in place and returns it.
        const inverse = matrix.clone().invert();
        const roundTrip = inverse.transform(matrix.transform(new paper.Point(1, 1)));
        expect(roundTrip.x).toBeCloseTo(1);
        expect(roundTrip.y).toBeCloseTo(1);
    });
});

describe('Color', () => {
    test('construct from hex and components', () => {
        const color = new paper.Color('#ff0000');
        expect(color.red).toBeCloseTo(1);
        expect(color.green).toBeCloseTo(0);
        expect(color.blue).toBeCloseTo(0);
        expect(color.alpha).toBe(1);
    });

    test('convert between color spaces and clone', () => {
        const color = new paper.Color(0.5, 0.25, 0.75);
        expect(color.type).toBe('rgb');
        const clone = color.clone();
        clone.alpha = 0.5;
        expect(color.alpha).toBe(1);
        expect(clone.alpha).toBe(0.5);
        const converted = color.convert('hsb');
        expect(converted.type).toBe('hsb');
    });

    test('gradient colors', () => {
        const gradient = new paper.Gradient();
        gradient.stops = [
            new paper.GradientStop(new paper.Color('#ff0000'), 0),
            new paper.GradientStop(new paper.Color('#0000ff'), 1)
        ];
        expect(gradient.stops.length).toBe(2);
        const color = new paper.Color({
            gradient,
            origin: new paper.Point(0, 0),
            destination: new paper.Point(10, 10)
        });
        expect(color.gradient).toBe(gradient);
        expect(color.type).toBe('gradient');
    });
});
