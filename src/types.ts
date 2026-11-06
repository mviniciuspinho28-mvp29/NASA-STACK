export type PerfilAcessoGabinete = 'Vereador' | 'Chefe de Gabinete' | 'Assessor de Rua';

export interface LogAuditoriaLGPD {
  id: string;
  dataHora: string;
  operadorNome: string;
  perfil: PerfilAcessoGabinete;
  acao: string;
  protocoloOuRegistro: string;
  detalhes: string;
}

