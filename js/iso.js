// Pure 2D coordinates (2.5D Isometric disabled).
export function control(x, y) {
  return [x, y];
}
export const project = (x, y) => [x, y];
export function camera(m, me) {
  return {
    ox: 0,
    oy: 0,
    point(a) {
      return {
        ...a,
        x: a.x,
        y: a.y,
        fx: a.fx || 0,
        fy: a.fy || 0,
        facing: Math.abs(a.fx) > 0.05 ? Math.sign(a.fx) : a.facing,
      };
    },
  };
}
