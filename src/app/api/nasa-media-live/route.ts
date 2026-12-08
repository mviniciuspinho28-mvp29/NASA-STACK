import { NextResponse } from 'next/server';

export interface NasaMediaGalleryItem {
  id: string;
  titulo: string;
  tituloEn: string;
  fonte: string;
  categoria: 'APOD' | 'Earth Observatory' | 'SVS' | 'NASA Images';
  imagemUrl: string;
  imagemHdUrl?: string;
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  linkOficial: string;
  descricao: string;
  descricaoEn: string;
  data: string;
}

export interface NasaVideoMetadataItem {
  nasaId: string;
  titulo: string;
  centro: string;
  data: string;
  descricao: string;
  linkOficial: string;
  creditoObrigatorio: string;
}

export interface NasaVisualExperienceResponse {
  origem: 'nasa-api-live' | 'nasa-curated-fallback';
  apodStatus: 'live' | 'video' | 'fallback';
  imagesStatus: 'live' | 'fallback';
  atualizadoEm: string;
  apod: NasaMediaGalleryItem;
  galeria: NasaMediaGalleryItem[];
  videosOrbitais?: NasaVideoMetadataItem[];
  portais3D: {
    id: string;
    nome: string;
    nomeEn: string;
    subtitulo: string;
    subtituloEn: string;
    url: string;
    badge: string;
  }[];
}

const NASA_CREDIT_STANDARD =
  'Crédito: NASA — Domínio Público (17 U.S.C. § 105) • Sem vínculo ou endosso institucional da NASA.';

const FEATURED_ORBITAL_VIDEO_IDS = [
  'GSFC_20140421_EarthOrbit_m11525',
  'Seeing Earth as Only NASA Can',
  'NHQ_2020_0423_NASA Science Live - Earth Day',
  'GSFC_20190419_Earth_m13188_Orbit',
  'FD 19 Earth',
  'art002m1200962241_Goodnight-Earth',
];

let nasaMediaMemoryCache: {
  data: NasaVisualExperienceResponse;
  expiresAt: number;
} | null = null;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 min cache para suportar milhares de acessos simultâneos

const CURATED_FALLBACK_APOD: NasaMediaGalleryItem = {
  id: 'apod-earth-horizon',
  titulo: 'Horizonte Orbital da Terra • Blue Marble & Atmosfera (NASA EOS)',
  tituloEn: 'Earth Orbital Horizon • Blue Marble & Atmosphere (NASA EOS)',
  fonte: 'NASA Earth Observatory / APOD',
  categoria: 'APOD',
  imagemUrl: '/nasa-shuttle-cockpit-cristal-o2.jpg',
  linkOficial: 'https://apod.nasa.gov/apod/astropix.html',
  descricao:
    'Visualização de alta resolução da atmosfera terrestre e cobertura de nuvens em tempo sinótico, base para detecção de tendências climáticas com significância p < 0.05.',
  descricaoEn:
    'High-resolution visualization of Earth’s atmosphere and synoptic cloud cover, serving as baseline for climate trend detection with p < 0.05 statistical significance.',
  data: new Date().toISOString().split('T')[0],
};

const CURATED_FALLBACK_GALERIA: NasaMediaGalleryItem[] = [
  {
    id: 'svs-31348-earth',
    titulo: 'NASA SVS • Simulação Cinemática de Dados Orbitais',
    tituloEn: 'NASA SVS • Cinematic Orbital Data Visualization',
    fonte: 'Scientific Visualization Studio (GSFC)',
    categoria: 'SVS',
    imagemUrl: '/cockpit-titulo-oficial-ref.jpg',
    linkOficial: 'https://svs.gsfc.nasa.gov/31348/',
    descricao:
      'Transformação de séries brutas de satélites (MODIS, EMIT, NISAR, GRACE-FO) em modelos visuais cinematográficos para análise científica.',
    descricaoEn:
      'Transforming raw satellite series (MODIS, EMIT, NISAR, GRACE-FO) into cinematic visual models for scientific analysis.',
    data: '2026',
  },
  {
    id: 'earth-obs-fires',
    titulo: 'NASA Earth Observatory • Monitoramento Amazônico e Cerrado',
    tituloEn: 'NASA Earth Observatory • Amazon & Cerrado Monitoring',
    fonte: 'NASA Earth Observatory',
    categoria: 'Earth Observatory',
    imagemUrl: '/nasa-shuttle-cockpit-cristal-o2.jpg',
    linkOficial: 'https://earthobservatory.nasa.gov/',
    descricao:
      'Imagens de satélite em alta resolução capturando aerossóis, anomalias térmicas e dinâmica hídrica em tempo real.',
    descricaoEn:
      'High-resolution satellite imagery capturing aerosols, thermal anomalies, and water dynamics in real time.',
    data: '2026',
  },
  {
    id: 'nasa-images-library',
    titulo: 'NASA Image & Video Library • Acervo Público (+140 mil itens)',
    tituloEn: 'NASA Image & Video Library • Public Archive (140k+ assets)',
    fonte: 'images.nasa.gov',
    categoria: 'NASA Images',
    imagemUrl: '/nasa-shuttle-cockpit-cristal-o2.jpg',
    linkOficial: 'https://www.nasa.gov/images/',
    descricao:
      'Repositório oficial em domínio público (17 U.S.C. § 105) com registros de missões Artemis, ISS, Webb e Earth Science.',
    descricaoEn:
      'Official public-domain repository (17 U.S.C. § 105) featuring Artemis, ISS, Webb, and Earth Science missions.',
    data: '2026',
  },
];

const PORTAIS_3D_OFICIAIS = [
  {
    id: 'eyes-earth',
    nome: "NASA's Eyes on the Earth",
    nomeEn: "NASA's Eyes on the Earth",
    subtitulo: 'Terra 3D com dados reais de satélites (CO₂, oceanos, furacões, umidade)',
    subtituloEn: '3D Earth with live satellite layers (CO₂, oceans, storms, soil moisture)',
    url: 'https://eyes.nasa.gov/apps/earth/',
    badge: '3D LIVE EARTH',
  },
  {
    id: 'eyes-solar',
    nome: "NASA's Eyes on the Solar System",
    nomeEn: "NASA's Eyes on the Solar System",
    subtitulo: '125+ sondas e rovers (Voyager, Perseverance, Artemis) de 1950 a 2050',
    subtituloEn: '125+ spacecraft & rovers (Voyager, Perseverance, Artemis) 1950–2050',
    url: 'https://eyes.nasa.gov/apps/solar-system/',
    badge: '125+ MISSIONS',
  },
  {
    id: 'eyes-exoplanets',
    nome: "NASA's Eyes on Exoplanets",
    nomeEn: "NASA's Eyes on Exoplanets",
    subtitulo: 'Exploração 3D de milhares de exoplanetas e atmosferas confirmadas',
    subtituloEn: '3D exploration of thousands of confirmed exoplanets & atmospheres',
    url: 'https://eyes.nasa.gov/apps/exoplanets/',
    badge: 'DEEP SPACE 3D',
  },
  {
    id: 'viewspace',
    nome: 'NASA / STScI ViewSpace',
    nomeEn: 'NASA / STScI ViewSpace',
    subtitulo: 'Comparador interativo de espectros (Webb Infravermelho vs. Hubble Visível)',
    subtituloEn: 'Interactive wavelength slider (Webb Infrared vs. Hubble Visible)',
    url: 'https://viewspace.org/',
    badge: 'SPECTRUM SLIDER',
  },
];

/**
 * Rota Node.js conectada às APIs públicas autorizadas da NASA (APOD & NASA Images API)
 * com fallback determinístico de alta disponibilidade.
 */
export async function GET() {
  if (nasaMediaMemoryCache && Date.now() < nasaMediaMemoryCache.expiresAt) {
    return NextResponse.json(nasaMediaMemoryCache.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
        'X-MVP29-Cache': 'HIT-MEMORY',
      },
    });
  }

  const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
  let origem: NasaVisualExperienceResponse['origem'] = 'nasa-curated-fallback';
  let apodStatus: NasaVisualExperienceResponse['apodStatus'] = 'fallback';
  let imagesStatus: NasaVisualExperienceResponse['imagesStatus'] = 'fallback';
  let apod = CURATED_FALLBACK_APOD;
  const galeria: NasaMediaGalleryItem[] = [...CURATED_FALLBACK_GALERIA];

  try {
    const apodRes = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(apiKey)}&thumbs=true`,
      { signal: AbortSignal.timeout(4500), next: { revalidate: 3600 } }
    );
    if (apodRes.ok) {
      const data = await apodRes.json();
      if (data?.url && (data?.media_type === 'image' || data?.media_type === 'video')) {
        origem = 'nasa-api-live';
        const isVideo = data.media_type === 'video';
        apodStatus = isVideo ? 'video' : 'live';
        apod = {
          id: `apod-${data.date || 'today'}`,
          titulo: data.title || CURATED_FALLBACK_APOD.titulo,
          tituloEn: data.title || CURATED_FALLBACK_APOD.tituloEn,
          fonte: isVideo ? 'NASA APOD Video (api.nasa.gov)' : 'NASA APOD API (api.nasa.gov)',
          categoria: 'APOD',
          mediaType: isVideo ? 'video' : 'image',
          videoUrl: isVideo ? data.url : undefined,
          imagemUrl: isVideo
            ? data.thumbnail_url || '/nasa-shuttle-cockpit-cristal-o2.jpg'
            : data.url,
          imagemHdUrl: isVideo ? undefined : data.hdurl || data.url,
          linkOficial: 'https://apod.nasa.gov/apod/astropix.html',
          descricao: data.explanation
            ? String(data.explanation).slice(0, 260) + '...'
            : CURATED_FALLBACK_APOD.descricao,
          descricaoEn: data.explanation
            ? String(data.explanation).slice(0, 260) + '...'
            : CURATED_FALLBACK_APOD.descricaoEn,
          data: data.date || CURATED_FALLBACK_APOD.data,
        };
      }
    }
  } catch {
    // Contingência determinística
  }

  try {
    const imgRes = await fetch(
      'https://images-api.nasa.gov/search?q=Earth%20satellite%20hurricane%20observatory&media_type=image&page_size=4',
      { signal: AbortSignal.timeout(4500), next: { revalidate: 3600 } }
    );
    if (imgRes.ok) {
      const json = await imgRes.json();
      const items = json?.collection?.items;
      if (Array.isArray(items) && items.length > 0) {
        origem = 'nasa-api-live';
        imagesStatus = 'live';
        const apiItems: NasaMediaGalleryItem[] = [];
        for (const entry of items.slice(0, 4)) {
          const meta = entry?.data?.[0];
          const link = entry?.links?.[0]?.href;
          if (meta?.nasa_id && link) {
            const hdLink = String(link).includes('~thumb.')
              ? String(link).replace('~thumb.', '~large.')
              : String(link);
            apiItems.push({
              id: `nasa-img-${meta.nasa_id}`,
              titulo: meta.title || 'NASA Earth Observation',
              tituloEn: meta.title || 'NASA Earth Observation',
              fonte: `NASA Images API • ${meta.center || 'NASA'}`,
              categoria: 'NASA Images',
              mediaType: 'image',
              imagemUrl: link,
              imagemHdUrl: hdLink,
              linkOficial: `https://images.nasa.gov/details/${meta.nasa_id}`,
              descricao: meta.description
                ? String(meta.description).slice(0, 200) + '...'
                : 'Imagem oficial de alta resolução do acervo público da NASA.',
              descricaoEn: meta.description
                ? String(meta.description).slice(0, 200) + '...'
                : 'Official high-resolution public-domain image from NASA archive.',
              data: meta.date_created ? String(meta.date_created).slice(0, 10) : '2026',
            });
          }
        }
        if (apiItems.length > 0) {
          galeria.unshift(...apiItems);
        }
      }
    }
  } catch {
    // Mantém acervo local curado
  }

  // Busca metadados oficiais dos vídeos orbitais na NASA Image & Video Library API (com falha segura)
  const videosOrbitais: NasaVideoMetadataItem[] = [];
  try {
    const videoResults = await Promise.allSettled(
      FEATURED_ORBITAL_VIDEO_IDS.map(async (vidQuery) => {
        const res = await fetch(
          `https://images-api.nasa.gov/search?q=${encodeURIComponent(vidQuery)}&media_type=video&page_size=1`,
          { signal: AbortSignal.timeout(3500), next: { revalidate: 3600 } }
        );
        if (!res.ok) return null;
        const json = await res.json();
        const item = json?.collection?.items?.[0];
        const meta = item?.data?.[0];
        if (!meta?.nasa_id) return null;
        return {
          nasaId: String(meta.nasa_id),
          titulo: String(meta.title || vidQuery),
          centro: String(meta.center || 'NASA'),
          data: meta.date_created ? String(meta.date_created).slice(0, 10) : '2026',
          descricao: meta.description
            ? String(meta.description).slice(0, 280) + (String(meta.description).length > 280 ? '...' : '')
            : 'Registro audiovisual oficial da NASA em domínio público.',
          linkOficial: `https://images.nasa.gov/details/${encodeURIComponent(String(meta.nasa_id))}`,
          creditoObrigatorio: NASA_CREDIT_STANDARD,
        } satisfies NasaVideoMetadataItem;
      })
    );
    for (const r of videoResults) {
      if (r.status === 'fulfilled' && r.value) {
        videosOrbitais.push(r.value);
      }
    }
  } catch {
    // Contingência determinística
  }

  const response: NasaVisualExperienceResponse = {
    origem,
    apodStatus,
    imagesStatus,
    atualizadoEm: new Date().toISOString(),
    apod,
    galeria: galeria.slice(0, 6),
    videosOrbitais,
    portais3D: PORTAIS_3D_OFICIAIS,
  };

  nasaMediaMemoryCache = {
    data: response,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return NextResponse.json(response, {
    headers: {
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      'X-MVP29-Cache': 'MISS-POPULATED',
    },
  });
}
