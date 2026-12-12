import {describe, expect, test} from 'vitest';
import paper from '../src/index.ts';

describe('paper runtime', () => {
    test('loads and exposes constructors', () => {
        expect(typeof paper.version).toBe('string');
        const scope = new paper.PaperScope();
        scope.setup(new scope.Size(100, 100));
        const path = new scope.Path();
        path.add(new scope.Point(0, 0));
        path.add(new scope.Point(10, 10));
        expect(path.segments.length).toBe(2);
        expect(path.bounds.width).toBe(10);
    });
});
