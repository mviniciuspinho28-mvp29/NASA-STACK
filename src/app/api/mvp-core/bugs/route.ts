import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import {
  verificarRateLimitSeguranca,
  sanitizarInputSeguranca,
  REGISTRO_DIREITO_INTELECTUAL_MVP29
} from '../../../../lib/nasaStackService';

/**
 * 🛡️ MVP CORE — DIAGNOSTIC ENDPOINT (PROTEGIDO)
 * O histórico interno de incidentes não é exposto publicamente.
 */

function autorizadoAdmin(request: NextRequest): boolean {
  const adminKey = process.env.MVP_ADMIN_KEY;
  if (!adminKey) return false;
  const headerKey = request.headers.get('x-mvp-admin-key');
  if (!headerKey) return false;
  const a = Buffer.from(headerKey, 'utf8');
  const b = Buffer.from(adminKey, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 60);
  if (!rateLimit.permitido) {
    return NextResponse.json({ erro: 'Rate limit excedido.' }, { status: 429 });
  }

  if (!autorizadoAdmin(request)) {
    return NextResponse.json(
      {
        sucesso: false,
        erro: 'Acesso restrito. Histórico técnico interno protegido.'
      },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      sucesso: true,
      timestamp: new Date().toISOString(),
      status: 'DIAGNOSTICO_INTERNO_PROTEGIDO',
      titularidade: REGISTRO_DIREITO_INTELECTUAL_MVP29
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 30);
  if (!rateLimit.permitido) {
    return NextResponse.json({ erro: 'Rate limit excedido.' }, { status: 429 });
  }

  if (!autorizadoAdmin(request)) {
    return NextResponse.json(
      {
        sucesso: false,
        erro: 'Acesso restrito. Autenticação administrativa obrigatória.'
      },
      { status: 401 }
    );
  }

  const payload = await request.json().catch(() => null);
  if (!payload || !payload.modulo || !payload.descricao) {
    return NextResponse.json(
      { erro: 'Campos obrigatórios ausentes: modulo, descricao.' },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      sucesso: true,
      ticketId: `INC-${Date.now()}`,
      modulo: sanitizarInputSeguranca(payload.modulo),
      recebidoEm: new Date().toISOString()
    },
    { status: 201 }
  );
}
