import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

await build({
  entryPoints: ['src/robot.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'assets/robot.js',
});
await copyFile('node_modules/three/LICENSE', 'assets/three-license.txt');
for (const [pkg, type] of [
  ['@fontsource-variable/dm-sans','wght'],
  ['@fontsource/ibm-plex-mono','500'],
  ['@fontsource/caveat','600'],
]) {
  const name = pkg.split('/')[1];
  const dir = 'node_modules/' + pkg;
  await copyFile(dir + '/files/' + name + '-latin-' + type + '-normal.woff2', 'assets/fonts/' + name + '.woff2');
  await copyFile(dir + '/LICENSE', 'assets/fonts/' + name + '-license.txt');
}
