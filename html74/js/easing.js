const curves = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};
const custom = 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  stairs = 'steps(5, end)';
const coords = (e) =>
  curves[e] ||
  e
    .slice(e.indexOf('(') + 1, -1)
    .split(',')
    .map(Number);
function uniform(e) {
  if (e === 'linear') return true;
  if (!e.startsWith('cubic-bezier(')) return false;
  const [x1, y1, x2, y2] = coords(e);
  return x1 === y1 && x2 === y2;
}
function progress(e, p) {
  if (e === 'linear') return p;
  if (e.startsWith('steps')) {
    const n = coords(e)[0];
    return Math.min(1, (Math.floor(p * n) + (e.includes('start') ? 1 : 0)) / n);
  }
  if (p === 0 || p === 1) return p;
  const [x, y, z, h] = coords(e),
    c = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let l = 0,
    r = 1;
  for (let i = 0; i < 27; i++) {
    const t = (l + r) / 2;
    if (c(x, z, t) < p) l = t;
    else r = t;
  }
  return c(y, h, (l + r) / 2);
}
function path(e, W, H) {
  let s = 'M0 ' + H * (1 - progress(e, 0));
  const n = e.startsWith('steps') ? coords(e)[0] : 80;
  for (let j = 1; j <= n; j++) {
    const x = j / n;
    if (e.startsWith('steps')) s += 'H' + x * W;
    s += 'L' + x * W + ' ' + H * (1 - progress(e, x));
  }
  return s;
}
