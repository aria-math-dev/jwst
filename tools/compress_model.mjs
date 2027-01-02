// Packs site/webb-model.js with meshopt, then unpacks it again and checks that every triangle and normal is unchanged.
// Only the order of the vertices differs. Run in tools/: npm install && node compress_model.mjs
import { readFileSync, writeFileSync } from 'fs';
import { createHash } from 'crypto';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { reorder } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const FILE = new URL('../site/webb-model.js', import.meta.url);
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

// every triangle as the numbers of its corners, whatever order the file holds them in
const shape = model =>
  model
    .getRoot()
    .listMeshes()
    .map(mesh => {
      const triangles = mesh.listPrimitives().flatMap(p => {
        const at = p.getAttribute('POSITION').getArray(),
          n = p.getAttribute('NORMAL').getArray(),
          ix = p.getIndices().getArray(),
          out = [];
        for (let i = 0; i < ix.length; i += 3) {
          const c = [0, 1, 2].map(k => {
            const v = ix[i + k] * 3;
            return [at[v], at[v + 1], at[v + 2], n[v], n[v + 1], n[v + 2]].join();
          });
          // a triangle may start at any corner, but must turn the same way
          const turns = [0, 1, 2].map(k => [c[k], c[(k + 1) % 3], c[(k + 2) % 3]].join(' ')).sort();
          out.push(p.getMaterial().getName() + turns[0]);
        }
        return out;
      });
      const hash = createHash('sha256').update(triangles.sort().join('\n')).digest('hex');
      return `${mesh.getName()} ${triangles.length} ${hash}`;
    })
    .join('\n');

const [, head, packed] = readFileSync(FILE, 'utf8').match(/^(\/\*.*?\*\/)\s*export default '([^']+)'/s);
const model = await io.readBinary(new Uint8Array(Buffer.from(packed, 'base64')));
const before = shape(model);
await model.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }));
model
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const out = await io.writeBinary(model);
if (shape(await io.readBinary(out)) !== before) throw Error('the packed model is not the same shape');
const note = head.includes('meshopt') ? head : head.replace(' */', ' Packed with meshopt. */');
writeFileSync(FILE, `${note}\nexport default '${Buffer.from(out).toString('base64')}';\n`);
console.log(
  before.split('\n').length,
  'parts unchanged,',
  packed.length,
  'to',
  Math.ceil(out.length / 3) * 4,
  'characters',
);
