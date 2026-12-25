import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Driver fields used in the browser, by src/components/Grid.tsx and src/pages/GridBuilder.tsx.
const DRIVER_FIELDS = [
  'id', 'name', 'number', 'team', 'contractEnd', 'optionYear', 'optionBeyond', 'basis', 'status', 'rookie', 'note', 'source', 'updated',
];
type Json = Record<string, unknown>;
const pick = (o: Json, keys: string[]) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));

/** Leaves data the browser never shows out of the client bundle. The pre-render gets everything. */
function slimData(): Plugin {
  const SLIM: [RegExp, (data: Json) => Json][] = [
    [/\/src\/data\/f1data\.json$/, (d) => ({ ...d, drivers: (d.drivers as Json[]).map((x) => pick(x, DRIVER_FIELDS)) })],
    [/\/src\/data\/changes\.json$/, () => ({ entries: [] })],
    [/\/src\/data\/careers\.json$/, () => ({})],
    [/\/src\/i18n\/content\/\w+\.json$/, (d) => ({ notes: d.notes, changes: {} })],
  ];
  return {
    name: 'slim-data',
    enforce: 'pre',
    apply: (_config, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    transform(code, id) {
      const slim = SLIM.find(([file]) => file.test(id))?.[1];
      if (slim) return { code: JSON.stringify(slim(JSON.parse(code) as Json)), map: null };
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [slimData(), react()],
  // The site search is its own small script, loaded on every page (scripts/prerender.mjs adds the tag).
  build: { rollupOptions: { input: isSsrBuild ? undefined : { index: 'index.html', search: 'src/search/client.ts' } } },
}));
