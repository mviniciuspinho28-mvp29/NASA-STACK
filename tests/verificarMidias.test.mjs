import test from 'node:test';
import assert from 'node:assert/strict';
import { extrairUrlsMidia, licencaPorHost } from '../src/lib/media/catalogoMidias.ts';

test('extrairUrlsMidia pega só mídias (mp4/jpg/png/páginas de vídeo NASA), sem duplicar e sem template', () => {
  const texto = `
    mp4: 'https://images-assets.nasa.gov/video/X/X~medium.mp4',
    dup: "https://images-assets.nasa.gov/video/X/X~medium.mp4",
    pagina: 'https://images.nasa.gov/details/GSFC_X',
    svs: 'https://svs.gsfc.nasa.gov/vis/a010000/a014100/frame.jpg',
    tpl: \`https://images-assets.nasa.gov/video/\${VIDEO_ID}/\${VIDEO_ID}~medium.mp4\`,
    site: 'https://www.earthdata.nasa.gov/',
    api: 'https://api.nasa.gov/planetary/apod',
  `;
  assert.deepEqual(extrairUrlsMidia(texto), [
    'https://images-assets.nasa.gov/video/X/X~medium.mp4',
    'https://images.nasa.gov/details/GSFC_X',
    'https://svs.gsfc.nasa.gov/vis/a010000/a014100/frame.jpg',
  ]);
});

test('licencaPorHost declara a licença de cada origem; desconhecido fica "verificar" (D6)', () => {
  assert.match(licencaPorHost('https://images-assets.nasa.gov/a.mp4'), /NASA/);
  assert.match(licencaPorHost('https://sentinel-cogs.s3.us-west-2.amazonaws.com/x/preview.jpg'), /Copernicus/);
  assert.equal(licencaPorHost('https://exemplo.com/a.jpg'), 'VERIFICAR');
});
