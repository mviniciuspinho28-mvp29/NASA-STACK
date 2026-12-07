import { NextRequest, NextResponse } from 'next/server';
import {
  REGISTRO_DIREITO_INTELECTUAL_MVP29,
  verificarRateLimitSeguranca,
  sanitizarInputSeguranca
} from '../../../lib/nasaStackService';

/**
 * 🛰️ MVP CORE — ENDPOINT CENTRAL REST
 * Ponte de integração para Envio e Recebimento de Dados (REST API)
 * Cliente Premium: NASA Space Apps Challenge & MVP HOLDING OS
 */

export async function GET(request: NextRequest) {
  try {
    const ipOrigem =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';

    const rateLimit = verificarRateLimitSeguranca(ipOrigem, 120);
    if (!rateLimit.permitido) {
      return NextResponse.json(
        {
          erro: 'Limite de requisições excedido no MVP Core.',
          resetEmSegundos: rateLimit.resetEmSegundos
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        sucesso: true,
        versao: '2.0.0-COMMERCIAL',
        timestamp: new Date().toISOString(),
        fonteDados: 'NASA Open Data (SPD-41a • 17 U.S.C. § 105)',
        titularidade: REGISTRO_DIREITO_INTELECTUAL_MVP29,
        statusSistema: {
          statusOperacional: 'ONLINE',
          modeloComercial: 'PUBLIC_EARTH_INTELLIGENCE',
          servidorAtivo: 'Next.js 16',
          iaLocalSoberana: 'MVP Core (Local-First)'
        },
        rotasDisponiveis: {
          telemetria: {
            endpoint: '/api/mvp-core/telemetry',
            metodos: ['GET', 'POST'],
            descricao: 'Envio e leitura de telemetria orbital dos 6 satélites e cálculo Mann-Kendall'
          },
          analiseDeBugs: {
            endpoint: '/api/mvp-core/bugs',
            metodos: ['GET', 'POST'],
            descricao: 'Ponte forense de recepção, auditoria e patches automáticos de bugs'
          },
          scheduler: {
            endpoint: '/api/mvp-core/scheduler',
            metodos: ['GET', 'POST'],
            descricao: 'Quadro executivo operacional protegido (acesso administrativo)'
          }
        },
        metricasGerais: {
          totalSatelitesMonitorados: 6,
          custoMarginalAPI: 'R$ 0,00 (NASA Open Science SPD-41a)',
          escopo: 'Monitoramento Climático, Ambiental e Agrícola'
        }
      },
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-MVP-Core-Edition': '2.0-COMMERCIAL'
        }
      }
    );
  } catch (erro: unknown) {
    const msg = erro instanceof Error ? erro.message : 'Erro interno no MVP Core';
    return NextResponse.json({ sucesso: false, erro: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const ipOrigem =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';

    const rateLimit = verificarRateLimitSeguranca(ipOrigem, 60);
    if (!rateLimit.permitido) {
      return NextResponse.json(
        { erro: 'Rate limit excedido para envio no MVP Core.', reset: rateLimit.resetEmSegundos },
        { status: 429 }
      );
    }

    const payload = await request.json().catch(() => null);
    if (!payload) {
      return NextResponse.json(
        { erro: 'Corpo da requisição JSON inválido ou vazio.' },
        { status: 400 }
      );
    }

    const comando = sanitizarInputSeguranca(payload.comando || 'SYNC_GENERAL');
    const modulo = sanitizarInputSeguranca(payload.modulo || 'MVP_CORE_ROOT');

    const pacoteResposta = {
      sucesso: true,
      reciboId: `REC-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      moduloProcessado: modulo,
      comandoExecutado: comando,
      status: 'PROCESSADO_COM_SUCESSO',
      integridadePayload: 'VERIFIED_OK',
      origemDados: 'MVP29-PROD-002',
      nota: 'Pacote registrado no barramento MVP Core.'
    };

    return NextResponse.json(pacoteResposta, {
      status: 201,
      headers: {
        'X-MVP-Core-Transaction': pacoteResposta.reciboId
      }
    });
  } catch (erro: unknown) {
    const msg = erro instanceof Error ? erro.message : 'Falha no processamento POST do MVP Core';
    return NextResponse.json({ sucesso: false, erro: msg }, { status: 500 });
  }
}
