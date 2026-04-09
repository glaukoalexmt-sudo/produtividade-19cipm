export type PostoGraduacao = 
  | 'Cel' | 'Ten Cel' | 'Maj' | 'Cap' | '1º Ten' | '2º Ten' | 'Asp' 
  | 'Sub Ten' | '1º Sgt' | '2º Sgt' | '3º Sgt' | 'Cb' | 'Sd';

export interface Policial {
  id: string;
  nome: string;
  posto: PostoGraduacao;
  matricula: string;
  unidade: string;
  ativo: boolean;
}

export interface ItemProdutividade {
  id: string;
  nome: string;
  pontos: number;
  ativo: boolean;
  observacao?: string;
}

export interface Lancamento {
  id: string;
  policialId: string;
  itemId: string;
  quantidade: number;
  pontosUnitarios: number;
  pontosCalculados: number;
  data: string; // ISO string
  mesReferencia: number; // 0-11
  anoReferencia: number;
  observacao?: string;
}

export interface BackupData {
  policiais: Policial[];
  itens: ItemProdutividade[];
  lancamentos: Lancamento[];
  version: string;
  exportedAt: string;
}

export interface RankingItem {
  policialId: string;
  nome: string;
  posto: string;
  matricula: string;
  totalPontos: number;
  totalItens: number;
  totalLancamentos: number;
  posicao?: number;
}
