import React, { useState, useMemo } from 'react';
import { storage } from '../lib/storage';
import { Lancamento } from '../types';
import ConfirmModal from './ConfirmModal';
import { 
  Search, 
  Trash2, 
  Calendar, 
  Filter, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Download
} from 'lucide-react';

export default function Historico() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>(storage.getLancamentos());
  const policiais = useMemo(() => storage.getPoliciais(), []);
  const itens = useMemo(() => storage.getItens(), []);

  const [filterMonth, setFilterMonth] = useState<number | 'all'>(new Date().getMonth());
  const [filterYear, setFilterYear] = useState<number | 'all'>(new Date().getFullYear());
  const [filterPolicial, setFilterPolicial] = useState<string>('all');
  const [filterItem, setFilterItem] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Modal states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isBulkConfirmOpen, setIsBulkConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const filteredData = useMemo(() => {
    return lancamentos.filter(l => {
      const matchMonth = filterMonth === 'all' || l.mesReferencia === filterMonth;
      const matchYear = filterYear === 'all' || l.anoReferencia === filterYear;
      const matchPolicial = filterPolicial === 'all' || l.policialId === filterPolicial;
      const matchItem = filterItem === 'all' || l.itemId === filterItem;
      return matchMonth && matchYear && matchPolicial && matchItem;
    }).sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [lancamentos, filterMonth, filterYear, filterPolicial, filterItem]);

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const updated = lancamentos.filter(l => l.id !== itemToDelete);
    setLancamentos(updated);
    storage.setLancamentos(updated);
    setItemToDelete(null);
  };

  const handleDeleteSelected = () => {
    setIsBulkConfirmOpen(true);
  };

  const confirmBulkDelete = () => {
    const updated = lancamentos.filter(l => !selectedIds.includes(l.id));
    setLancamentos(updated);
    storage.setLancamentos(updated);
    setSelectedIds([]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredData.map(l => l.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-gray-900 font-bold">
          <Filter size={18} />
          Filtros de Pesquisa
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Mês</label>
            <select 
              value={filterMonth} 
              onChange={(e) => setFilterMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-[#141414]"
            >
              <option value="all">Todos os Meses</option>
              {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ano</label>
            <select 
              value={filterYear} 
              onChange={(e) => setFilterYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-[#141414]"
            >
              <option value="all">Todos os Anos</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Policial</label>
            <select 
              value={filterPolicial} 
              onChange={(e) => setFilterPolicial(e.target.value)}
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-[#141414]"
            >
              <option value="all">Todos os Policiais</option>
              {policiais.map(p => <option key={p.id} value={p.id}>{p.posto} {p.nome}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Item</label>
            <select 
              value={filterItem} 
              onChange={(e) => setFilterItem(e.target.value)}
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-[#141414]"
            >
              <option value="all">Todos os Itens</option>
              {itens.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="bg-[#141414] text-white p-4 rounded-xl flex items-center justify-between animate-in slide-in-from-top-2 duration-200">
          <p className="text-sm font-bold">{selectedIds.length} lançamentos selecionados</p>
          <button 
            onClick={handleDeleteSelected}
            className="flex items-center gap-2 bg-rose-600 px-4 py-2 rounded-lg font-bold text-xs hover:bg-rose-700 transition-all"
          >
            <Trash2 size={14} />
            Excluir Selecionados
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.length === filteredData.length && filteredData.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-[#141414] focus:ring-[#141414]"
                  />
                </th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Data Lanç.</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Ref.</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Policial</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Item</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Qtd</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Pontos</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length > 0 ? filteredData.map((l) => {
                const p = policiais.find(pol => pol.id === l.policialId);
                const i = itens.find(item => item.id === l.itemId);
                return (
                  <tr key={l.id} className={`hover:bg-gray-50 transition-colors group ${selectedIds.includes(l.id) ? 'bg-gray-50' : ''}`}>
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(l.id)}
                        onChange={() => toggleSelect(l.id)}
                        className="w-4 h-4 rounded border-gray-300 text-[#141414] focus:ring-[#141414]"
                      />
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">
                      {new Date(l.data).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-700">
                      {months[l.mesReferencia].substring(0, 3)}/{l.anoReferencia}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-sm text-gray-900">{p?.posto} {p?.nome}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{i?.nome}</p>
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-bold">
                      {l.quantidade}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-black text-xs">
                        {l.pontosCalculados.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(l.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400 italic">
                    Nenhum lançamento encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Lançamento"
        message="Tem certeza que deseja excluir este lançamento permanentemente?"
        confirmText="Excluir"
      />

      <ConfirmModal
        isOpen={isBulkConfirmOpen}
        onClose={() => setIsBulkConfirmOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Excluir Selecionados"
        message={`Tem certeza que deseja excluir os ${selectedIds.length} lançamentos selecionados? Esta ação não pode ser desfeita.`}
        confirmText="Excluir Todos"
      />
    </div>
  );
}
