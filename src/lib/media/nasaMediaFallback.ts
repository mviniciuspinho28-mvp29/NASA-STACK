/**
 * Mídias de reserva da galeria NASA (quando a APOD ou a NASA Images API não respondem).
 * Fonte única, usada pela rota /api/nasa-media-live e pelo estado inicial do NasaVisualExperienceHub.
 *
 * Regra (D6 + Doutrina de Mídias KPI-31): só imagem da NASA com origem comprovada e crédito correto.
 * Nunca usar tela própria da MVP29 nem foto sem origem registrada com crédito da NASA.
 */
import type { NasaMediaGalleryItem } from '../../app/api/nasa-media-live/route';

/** Arquivos locais que são cópia de imagem NASA em domínio público, com origem registrada. */
export const IMAGENS_LOCAIS_NASA_VERIFICADAS: readonly string[] = ['/textures/earth-night.jpg'];

const ARQUIVO_GSFC_ID = 'GSFC_20171208_Archive_e001016';
const ARQUIVO_GSFC_IMG = `https://images-assets.nasa.gov/image/${ARQUIVO_GSFC_ID}/${ARQUIVO_GSFC_ID}~orig.jpg`;

export const FALLBACK_APOD: NasaMediaGalleryItem = {
  id: 'apod-reserva-black-marble',
  titulo: 'Terra à noite • NASA Black Marble (a foto do dia da APOD não respondeu)',
  tituloEn: 'Earth at night • NASA Black Marble (APOD did not respond)',
  fonte: 'NASA Earth Observatory • Black Marble (domínio público)',
  categoria: 'APOD',
  imagemUrl: '/textures/earth-night.jpg',
  linkOficial: 'https://earthobservatory.nasa.gov/features/NightLights',
  descricao:
    'A foto astronômica do dia (APOD) está indisponível agora. Enquanto isso, mostramos a Terra à noite registrada pela NASA (Black Marble).',
  descricaoEn:
    'The Astronomy Picture of the Day (APOD) is unavailable right now. Meanwhile we show Earth at night as recorded by NASA (Black Marble).',
  data: 'reserva',
};

export const FALLBACK_GALERIA: NasaMediaGalleryItem[] = [
  {
    id: 'earth-obs-portal',
    titulo: 'NASA Earth Observatory • portal oficial',
    tituloEn: 'NASA Earth Observatory • official portal',
    fonte: 'NASA Earth Observatory',
    categoria: 'Earth Observatory',
    imagemUrl: ARQUIVO_GSFC_IMG,
    linkOficial: 'https://earthobservatory.nasa.gov/',
    descricao: 'Imagens de satélite e reportagens da NASA sobre aerossóis, queimadas e água. Imagem: arquivo NASA Goddard.',
    descricaoEn: 'NASA satellite imagery and stories on aerosols, fires and water. Image: NASA Goddard archive.',
    data: 'reserva',
  },
  {
    id: 'nasa-images-library',
    titulo: 'NASA Image & Video Library • acervo público',
    tituloEn: 'NASA Image & Video Library • public archive',
    fonte: 'images.nasa.gov',
    categoria: 'NASA Images',
    imagemUrl: ARQUIVO_GSFC_IMG,
    linkOficial: `https://images.nasa.gov/details/${ARQUIVO_GSFC_ID}`,
    descricao:
      'Acervo oficial em domínio público (17 U.S.C. § 105) com missões Artemis, ISS, Webb e Ciências da Terra.',
    descricaoEn: 'Official public-domain archive (17 U.S.C. § 105) with Artemis, ISS, Webb and Earth Science missions.',
    data: 'reserva',
  },
];
