// `node:fs` / `node:path` / `node:url` are only touched for on-disk databases; never in the preview.
const noop = () => {};
export default { mkdirSync: noop, existsSync: () => false, dirname: (p) => p, join: (...a) => a.join('/'), resolve: (...a) => a.join('/') };
export const fileURLToPath = (u) => String(u);
