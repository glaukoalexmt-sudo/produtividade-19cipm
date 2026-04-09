import { Policial, ItemProdutividade, Lancamento, BackupData } from '../types';

const STORAGE_KEYS = {
  POLICIAIS: 'pm_prod_policiais',
  ITENS: 'pm_prod_itens',
  LANCAMENTOS: 'pm_prod_lancamentos',
};

export const DEFAULT_ITENS: Omit<ItemProdutividade, 'id'>[] = [
  { nome: 'Notificações', pontos: 1, ativo: true },
  { nome: 'Apreensões', pontos: 1, ativo: true },
  { nome: 'Veículos recuperados em ação', pontos: 1, ativo: true },
  { nome: 'Veículos localizados', pontos: 1, ativo: true },
  { nome: 'Drogas até 10g', pontos: 1, ativo: true },
  { nome: 'Drogas de 11g a 100g', pontos: 1, ativo: true },
  { nome: 'Drogas de 101g a 1kg', pontos: 1, ativo: true },
  { nome: 'Drogas acima de 1kg', pontos: 1, ativo: true },
  { nome: 'Armas apreendidas', pontos: 1, ativo: true },
  { nome: 'Flagrantes', pontos: 1, ativo: true },
  { nome: 'TCO', pontos: 1, ativo: true },
];

export const storage = {
  getPoliciais: (): Policial[] => {
    const data = localStorage.getItem(STORAGE_KEYS.POLICIAIS);
    return data ? JSON.parse(data) : [];
  },
  setPoliciais: (policiais: Policial[]) => {
    localStorage.setItem(STORAGE_KEYS.POLICIAIS, JSON.stringify(policiais));
  },

  getItens: (): ItemProdutividade[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ITENS);
    if (!data) {
      const initial = DEFAULT_ITENS.map((item, index) => ({
        ...item,
        id: `default-${index}`,
      }));
      storage.setItens(initial);
      return initial;
    }
    return JSON.parse(data);
  },
  setItens: (itens: ItemProdutividade[]) => {
    localStorage.setItem(STORAGE_KEYS.ITENS, JSON.stringify(itens));
  },

  getLancamentos: (): Lancamento[] => {
    const data = localStorage.getItem(STORAGE_KEYS.LANCAMENTOS);
    return data ? JSON.parse(data) : [];
  },
  setLancamentos: (lancamentos: Lancamento[]) => {
    localStorage.setItem(STORAGE_KEYS.LANCAMENTOS, JSON.stringify(lancamentos));
  },

  clearAll: () => {
    localStorage.removeItem(STORAGE_KEYS.POLICIAIS);
    localStorage.removeItem(STORAGE_KEYS.ITENS);
    localStorage.removeItem(STORAGE_KEYS.LANCAMENTOS);
  },

  exportData: (): string => {
    const data: BackupData = {
      policiais: storage.getPoliciais(),
      itens: storage.getItens(),
      lancamentos: storage.getLancamentos(),
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  },

  importData: (json: string) => {
    try {
      const data: BackupData = JSON.parse(json);
      if (data.policiais) storage.setPoliciais(data.policiais);
      if (data.itens) storage.setItens(data.itens);
      if (data.lancamentos) storage.setLancamentos(data.lancamentos);
      return true;
    } catch (e) {
      console.error('Erro ao importar dados', e);
      return false;
    }
  }
};
