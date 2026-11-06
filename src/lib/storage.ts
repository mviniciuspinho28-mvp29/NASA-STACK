import { LogAuditoriaLGPD, PerfilAcessoGabinete } from '../types';

const AUDITORIA_KEY = 'mvp29_prod_002_nasa_stack_auditoria_lgpd_v1';

const LOGS_INICIAIS: LogAuditoriaLGPD[] = [
  {
    id: 'log-nasa-1',
    dataHora: '05/11/2026 16:30',
    operadorNome: 'Marcus Vinicius Mattos de Pinho (MVP HOLDING)',
    perfil: 'Vereador',
    acao: 'Inicialização Isolada MVP29-PROD-002',
    protocoloOuRegistro: 'NASA STACK BRASIL 2026',
    detalhes: 'Aplicação dedicada do Produto #02 (MVP29-PROD-002) iniciada com código próprio e blindagem em 7 camadas.'
  }
];

export const getLogsAuditoriaLGPD = (): LogAuditoriaLGPD[] => {
  if (typeof window === 'undefined') return LOGS_INICIAIS;
  const raw = localStorage.getItem(AUDITORIA_KEY);
  if (!raw) {
    localStorage.setItem(AUDITORIA_KEY, JSON.stringify(LOGS_INICIAIS));
    return LOGS_INICIAIS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return LOGS_INICIAIS;
  }
};

export const registrarLogAuditoriaLGPD = (
  operadorNome: string,
  perfil: PerfilAcessoGabinete,
  acao: string,
  detalhes: string,
  protocoloOuRegistro = 'MVP29-PROD-002'
): void => {
  if (typeof window === 'undefined') return;
  const atuais = getLogsAuditoriaLGPD();
  const novo: LogAuditoriaLGPD = {
    id: `log-${Date.now()}`,
    dataHora: new Date().toLocaleString('pt-BR'),
    operadorNome,
    perfil,
    acao,
    protocoloOuRegistro,
    detalhes
  };
  localStorage.setItem(AUDITORIA_KEY, JSON.stringify([novo, ...atuais].slice(0, 100)));
};
