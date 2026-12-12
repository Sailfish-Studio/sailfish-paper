import paper from '../../src/index.ts';

export type PaperScope = typeof paper;
export type PaperPath = InstanceType<typeof paper.Path>;

/**
 * Create an isolated Paper.js scope with a 480x360 project. Each test gets its
 * own scope so projects do not leak between test cases.
 */
export function createScope(width = 480, height = 360): PaperScope {
    const scope = new paper.PaperScope();
    scope.setup(new scope.Size(width, height));
    return scope;
}

/** Create a path from a list of [x, y] points. */
export function createPath(
    scope: PaperScope,
    points: ReadonlyArray<readonly [number, number]>,
    closed = true
): paper.Path {
    const path = new scope.Path({insert: true});
    for (const [x, y] of points) {
        path.add(new scope.Point(x, y));
    }
    if (closed) {
        path.closed = true;
    }
    return path;
}
