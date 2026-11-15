import { NextRequest, NextResponse } from 'next/server';
import {
  REGISTRO_DIREITO_INTELECTUAL_MVP29,
  CAMADAS_SEGURANCA_ATIVA_MVP29,
  MATRIZ_ANTI_HACKER_7_CAMADAS_MUNDIAIS,
  PROTOCOLO_ANTI_ALUCINACAO_E_COMPLIANCE_GLOBAL,
  MODULOS_CENTRAL_AO_VIVO_MVP01,
  DEZ_PILARES_NASA_STACK_2026,
  verificarRateLimitSeguranca,
  sanitizarInputSeguranca,
  validarFontesGratuitasNasaStack
} from '../../../lib/nasaStackService';

export async function GET(request: NextRequest) {
  try {
    const ipOrigem =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';

    // 1. Proteção Anti-DDoS / Rate Limiting por IP
    const rateLimit = verificarRateLimitSeguranca(ipOrigem, 60);
    if (!rateLimit.permitido) {
      return NextResponse.json(
        {
          status: 'bloqueado_waf',
          mensagem:
            'Limite de requisições por minuto excedido. Proteção ativa MVP29 contra abuso / DDoS.',
          resetEmSegundos: rateLimit.resetEmSegundos
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.resetEmSegundos),
            'X-MVP29-WAF-Status': 'RATE_LIMITED'
          }
        }
      );
    }

    // 2. Sanitização de parâmetros de busca contra XSS / Injection
    const { searchParams } = new URL(request.url);
    const filtroPilar = sanitizarInputSeguranca(searchParams.get('pilar'));
    const modoValidacao = searchParams.get('validar') !== 'false';

    const pilaresFiltrados = filtroPilar
      ? DEZ_PILARES_NASA_STACK_2026.filter(
          (p) =>
            p.id.toLowerCase().includes(filtroPilar.toLowerCase()) ||
            p.nomePrograma.toLowerCase().includes(filtroPilar.toLowerCase())
        )
      : DEZ_PILARES_NASA_STACK_2026;

    const validacoesAoVivo = modoValidacao ? await validarFontesGratuitasNasaStack() : [];

    return NextResponse.json(
      {
        status: 'sucesso',
        timestamp: new Date().toISOString(),
        direitoIntelectual: REGISTRO_DIREITO_INTELECTUAL_MVP29,
        segurancaAtiva: {
          wafStatus: 'PROTEGIDO',
          ipAuditado: ipOrigem,
          requisicoesRestantesJanela: rateLimit.restantes,
          resetJanelaSegundos: rateLimit.resetEmSegundos,
          camadasDeDefesa: CAMADAS_SEGURANCA_ATIVA_MVP29,
          matrizAntiHacker7CamadasMundiais: MATRIZ_ANTI_HACKER_7_CAMADAS_MUNDIAIS,
          auditoriaAntiAlucinacaoEComplianceGlobal: PROTOCOLO_ANTI_ALUCINACAO_E_COMPLIANCE_GLOBAL
        },
        centralAoVivoMVP01: {
          nomeMVP:
            'Central Ao Vivo NASA STACK BRASIL 2026 — Inteligência Climática SERVIR/EOS + Radar NISAR + Defesa Planetária DART/Hera (Novembro 2026)',
          proprietariaIntelectual:
            'MVP HOLDING — Marcus Vinicius Mattos de Pinho (MVP28 - PSG | MVP29 - Inovação e Tecnologia)',
          modulosIntegrados: MODULOS_CENTRAL_AO_VIVO_MVP01
        },
        resumoStack: {
          totalPilaresMapeados: DEZ_PILARES_NASA_STACK_2026.length,
          totalEndpointsGratuitos: DEZ_PILARES_NASA_STACK_2026.reduce(
            (acc, p) => acc + p.apisGratuitasOficiais.length,
            0
          ),
          totalConectoresMCP: DEZ_PILARES_NASA_STACK_2026.length,
          custoLicenciamentoAPIs: 'R$ 0,00 (100% Dados Abertos Gratuitos NASA / JPL / Earthdata)'
        },
        validacoesTempoReal: validacoesAoVivo,
        pilaresNasaStack2026: pilaresFiltrados
      },
      {
        status: 200,
        headers: {
          'X-MVP29-Intellectual-Property':
            'Marcus Vinicius Mattos de Pinho - MVP29 Enterprise OS - NASA STACK BRASIL 2026',
          'X-MVP29-WAF-Status': 'VERIFIED_SECURE',
          'X-RateLimit-Remaining': String(rateLimit.restantes)
        }
      }
    );
  } catch (err: unknown) {
    const mensagem =
      err instanceof Error ? err.message : 'Erro interno ao processar NASA STACK BRASIL 2026';
    return NextResponse.json({ status: 'erro', mensagem }, { status: 500 });
  }
}
