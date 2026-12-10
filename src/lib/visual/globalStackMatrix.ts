/**
 * Matriz pura das 20 plataformas globais gratuitas (2006–2026) para
 * monitoramento orbital e tradução científica aberta.
 * Regra D3 (dados separados da tela) e D6 (status honesto: active vs. roadmap).
 */

export type StackCategory = 'geospatial' | 'ai-translation';
export type StackStatus = 'active' | 'roadmap';
export type StackFilter = 'all' | StackCategory | 'active';

export interface GlobalStackEntry {
  rank: number;
  name: string;
  era: string;
  category: StackCategory;
  status: StackStatus;
  url: string;
  rolePt: string;
  roleEn: string;
  integrationPt: string;
  integrationEn: string;
}

export const GLOBAL_OPEN_STACK_20: readonly GlobalStackEntry[] = [
  // 1. Monitoramento de Satélite e Dados Geoespaciais (10)
  {
    rank: 1,
    name: 'Copernicus Data Space (ESA)',
    era: '2014+',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://dataspace.copernicus.eu/',
    rolePt: 'Acesso gratuito via API aos satélites Sentinel (radar, óptico e atmosférico).',
    roleEn: 'Free API access to Sentinel satellites (radar, optical, atmospheric).',
    integrationPt: 'Próxima camada: fusão Sentinel-1/2 com NISAR e MODIS.',
    integrationEn: 'Next layer: Sentinel-1/2 fusion alongside NISAR & MODIS.',
  },
  {
    rank: 2,
    name: 'NASA Earthdata / CMR & GIBS',
    era: '2010+',
    category: 'geospatial',
    status: 'active',
    url: 'https://www.earthdata.nasa.gov/',
    rolePt: 'Catálogo global RESTful de missões MODIS, VIIRS, EMIT, POWER e GIBS.',
    roleEn: 'Global RESTful catalog for MODIS, VIIRS, EMIT, POWER & GIBS.',
    integrationPt: 'Ativo ao vivo nas 6 telas orbitais e rotas /api/nasa-*.',
    integrationEn: 'Live across the 6 orbital screens and /api/nasa-* routes.',
  },
  {
    rank: 3,
    name: 'Google Earth Engine (GEE)',
    era: '2010+',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://cloud.google.com/earth-engine',
    rolePt: 'Processamento em nuvem de petabytes de séries temporais de satélite.',
    roleEn: 'Cloud-scale processing of petabyte satellite time series.',
    integrationPt: 'Arquitetura alvo para séries históricas de longa duração.',
    integrationEn: 'Target architecture for multi-decade historical series.',
  },
  {
    rank: 4,
    name: 'STAC (SpatioTemporal Asset Catalog)',
    era: '2018+',
    category: 'geospatial',
    status: 'active',
    url: 'https://www.usgs.gov/landsat-missions/spatiotemporal-asset-catalog-stac',
    rolePt: 'Padrão aberto JSON que unifica buscas de imagens entre provedores.',
    roleEn: 'Open JSON specification standardizing satellite search across providers.',
    integrationPt: 'Ativo: carta Sentinel-2 da capa via STAC Earth Search (/api/stac-sentinel). Próximo: Landsat e INPE.',
    integrationEn: 'Active: Sentinel-2 hero card via STAC Earth Search (/api/stac-sentinel). Next: Landsat and INPE.',
  },
  {
    rank: 5,
    name: 'Cloud Optimized GeoTIFF (COG)',
    era: '2016+',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://www.cogeo.org/',
    rolePt: 'Leitura HTTP por recorte geográfico sem baixar arquivos inteiros de GB.',
    roleEn: 'HTTP range reads by bounding box without downloading full GB files.',
    integrationPt: 'Zero custo de servidor ao ler direto de buckets abertos.',
    integrationEn: 'Zero-egress server footprint reading directly from open buckets.',
  },
  {
    rank: 6,
    name: 'INPE TerraBrasilis / BDQueimadas',
    era: 'Brasil',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://terrabrasilis.dpi.inpe.br/',
    rolePt: 'Dados abertos de desmatamento, cobertura vegetal e focos de calor.',
    roleEn: 'Open Brazilian deforestation, land-cover and wildfire hotspot data.',
    integrationPt: 'Hoje só link de referência; ingestão dos dados INPE (STAC/WFS) é a próxima etapa.',
    integrationEn: 'Reference link only today; INPE data ingestion (STAC/WFS) is the next step.',
  },
  {
    rank: 7,
    name: 'OpenStreetMap (Overpass API)',
    era: '2004+',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://www.openstreetmap.org/',
    rolePt: 'Base vetorial global gratuita (rios, estradas, subestações, cidades).',
    roleEn: 'Free global vector layer (rivers, roads, grids, municipalities).',
    integrationPt: 'Cruzamento territorial para alertas municipais e logística.',
    integrationEn: 'Territorial overlay for municipal alerts and logistics.',
  },
  {
    rank: 8,
    name: 'NOAA GOES / AWS Open Data',
    era: 'Aberto',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://aws.amazon.com/opendata/',
    rolePt: 'Satélites geoestacionários meteorológicos em tempo quase real.',
    roleEn: 'Near-real-time geostationary weather satellite streams.',
    integrationPt: 'Expansão meteorológica contínua para América do Sul.',
    integrationEn: 'Continuous weather expansion for South America.',
  },
  {
    rank: 9,
    name: 'CelesTrak / Space-Track (TLE / SGP4)',
    era: 'Histórico+',
    category: 'geospatial',
    status: 'active',
    url: 'https://celestrak.org/',
    rolePt: 'Elementos orbitais TLE atualizados para propagação física SGP4.',
    roleEn: 'Live TLE orbital elements for real-time SGP4 propagation.',
    integrationPt: 'Ativo ao vivo no Globo 3D WebGL (/api/orbital-tle + satellite.js).',
    integrationEn: 'Live in the 3D WebGL Globe (/api/orbital-tle + satellite.js).',
  },
  {
    rank: 10,
    name: 'SatNOGS (Libre Space Foundation)',
    era: '2014+',
    category: 'geospatial',
    status: 'roadmap',
    url: 'https://satnogs.org/',
    rolePt: 'Rede global aberta de estações terrestres que decodificam telemetria.',
    roleEn: 'Open global ground-station network decoding live telemetry.',
    integrationPt: 'Integração futura para recepção comunitária de CubeSats.',
    integrationEn: 'Future integration for community CubeSat reception.',
  },

  // 2. Tradução Técnica, Científica e IA Aberta (10)
  {
    rank: 11,
    name: 'Meta NLLB (No Language Left Behind)',
    era: '2022+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://ai.meta.com/research/no-language-left-behind/',
    rolePt: 'Tradução neural aberta em +200 idiomas sem dependência de API paga.',
    roleEn: 'Open-weights neural translation across 200+ languages.',
    integrationPt: 'Só pesquisa: licença CC-BY-NC (uso não comercial). Não entra no produto.',
    integrationEn: 'Research only: CC-BY-NC license (non-commercial). Not shipped in the product.',
  },
  {
    rank: 12,
    name: 'LibreTranslate (Self-Hosted)',
    era: '2020+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://libretranslate.com/',
    rolePt: 'Motor de tradução 100% open-source via Docker com privacidade local.',
    roleEn: '100% open-source self-hosted Docker translation engine.',
    integrationPt: 'Licença AGPL: só como serviço isolado, sem misturar ao código do produto. Requer Docker.',
    integrationEn: 'AGPL license: isolated service only, never mixed into product code. Requires Docker.',
  },
  {
    rank: 13,
    name: 'OPUS-MT (Helsinki-NLP)',
    era: '2018+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://aclanthology.org/2020.eamt-1.61/',
    rolePt: '+1.000 modelos neurais treinados em corpora científicos e institucionais.',
    roleEn: '1,000+ neural models trained on scientific & institutional corpora.',
    integrationPt: 'Par PT-EN técnico para boletins NASA/IPCC sem perda semântica.',
    integrationEn: 'Technical PT-EN pair for NASA/IPCC bulletins.',
  },
  {
    rank: 14,
    name: 'Whisper (Open Weights)',
    era: '2022+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://github.com/openai/whisper',
    rolePt: 'Transcrição e tradução aberta de áudio técnico e transmissões.',
    roleEn: 'Open-weights speech transcription & technical audio translation.',
    integrationPt: 'Transcrição de briefings de voo e áudios de estações.',
    integrationEn: 'Transcription for flight briefings and station audio.',
  },
  {
    rank: 15,
    name: 'Ollama (local) + Hugging Face Transformers',
    era: '2018+',
    category: 'ai-translation',
    status: 'active',
    url: 'https://ollama.com/',
    rolePt: 'Execução local/aberta de LLMs e modelos de resumo científico.',
    roleEn: 'Local/open execution of LLMs and scientific summarization models.',
    integrationPt: 'Ollama ativo na infraestrutura local MVP Core (GPU + MCP); Transformers ainda não instalado.',
    integrationEn: 'Ollama active in local MVP Core infrastructure (GPU + MCP); Transformers not installed yet.',
  },
  {
    rank: 16,
    name: 'SciBERT / SPECTER (AllenAI)',
    era: '2019+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://allenai.org/',
    rolePt: 'Modelos treinados em milhões de artigos para entender jargões técnicos.',
    roleEn: 'Language models trained on millions of scientific papers.',
    integrationPt: 'Indexação semântica de laudos Mann-Kendall e espectrometria.',
    integrationEn: 'Semantic indexing of Mann-Kendall & spectral reports.',
  },
  {
    rank: 17,
    name: 'Semantic Scholar API',
    era: '2015+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://www.semanticscholar.org/product/api',
    rolePt: 'API gratuita com metadados e resumos para contextualizar referências.',
    roleEn: 'Free API providing paper metadata & abstracts for grounding.',
    integrationPt: 'Ancoragem bibliográfica automática em pareceres.',
    integrationEn: 'Automated bibliographic grounding for reports.',
  },
  {
    rank: 18,
    name: 'Wikidata / DBpedia (SPARQL)',
    era: '2007+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://www.wikidata.org/',
    rolePt: 'Dicionário multilíngue exato para sensores, bandas e espécies.',
    roleEn: 'Exact multilingual knowledge graph for sensors, bands & species.',
    integrationPt: 'Evita tradução genérica de termos científicos na capa.',
    integrationEn: 'Prevents generic translation of scientific terminology.',
  },
  {
    rank: 19,
    name: 'Tesseract OCR',
    era: '2005+',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://github.com/tesseract-ocr/tesseract',
    rolePt: 'Extração gratuita de texto de relatórios técnicos digitalizados.',
    roleEn: 'Open-source OCR for scanned technical reports and charts.',
    integrationPt: 'Pré-processamento de documentos ambientais e laudos.',
    integrationEn: 'Pre-processing of environmental reports and filings.',
  },
  {
    rank: 20,
    name: 'FastAPI + GeoPandas',
    era: 'Moderno',
    category: 'ai-translation',
    status: 'roadmap',
    url: 'https://geopandas.org/',
    rolePt: 'Stack Python de alta performance ligando GeoTIFF/STAC a modelos de IA.',
    roleEn: 'High-performance Python stack bridging GeoTIFF/STAC to AI.',
    integrationPt: 'Microsserviço geoespacial para próxima fase de escala.',
    integrationEn: 'Geospatial microservice for the next scaling phase.',
  },
];

export function filterGlobalOpenStack(filter: StackFilter): GlobalStackEntry[] {
  if (filter === 'all') return [...GLOBAL_OPEN_STACK_20];
  if (filter === 'active') return GLOBAL_OPEN_STACK_20.filter((item) => item.status === 'active');
  return GLOBAL_OPEN_STACK_20.filter((item) => item.category === filter);
}

export function getGlobalStackSummary() {
  const total = GLOBAL_OPEN_STACK_20.length;
  const geospatialCount = GLOBAL_OPEN_STACK_20.filter((i) => i.category === 'geospatial').length;
  const aiCount = GLOBAL_OPEN_STACK_20.filter((i) => i.category === 'ai-translation').length;
  const activeCount = GLOBAL_OPEN_STACK_20.filter((i) => i.status === 'active').length;
  const roadmapCount = total - activeCount;

  return { total, geospatialCount, aiCount, activeCount, roadmapCount };
}
