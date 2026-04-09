import React, { useState, useMemo } from 'react';
import { storage } from '../lib/storage';
import { Policial, ItemProdutividade, Lancamento } from '../types';
import { 
  Users, 
  ListChecks, 
  ChevronRight, 
  Save, 
  AlertCircle, 
  CheckCircle2,
  Calendar,
  Info,
  Plus,
  Minus
} from 'lucide-react';
import { motion } from 'motion/react';

export default function LancamentoRapido() {
  const policiais = useMemo(() => storage.getPoliciais().filter(p => p.ativo), []);
  const itens = useMemo(() => storage.getItens().filter(i => i.ativo), []);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedPoliciais, setSelectedPoliciais] = useState<string[]>([]);
  const [selectedItens, setSelectedItens] = useState<Record<string, number>>({});
  const [showPreview, setShowPreview] = useState(false);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const togglePolicial = (id: string) => {
    setSelectedPoliciais(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const toggleItem = (id: string) => {
    setSelectedItens(prev => {
      const next = { ...prev };
      if (id in next) {
        delete next[id];
      } else {
        next[id] = 1;
      }
      return next;
    });
  };

  const updateItemQty = (id: string, qty: number) => {
    setSelectedItens(prev => {
      const next = { ...prev };
      if (qty <= 0) {
        delete next[id];
      } else {
        next[id] = qty;
      }
      return next;
    });
  };

  const previewData = useMemo(() => {
    const itemsList = Object.entries(selectedItens).map(([id, qty]) => {
      const item = itens.find(i => i.id === id);
      return {
        id,
        nome: item?.nome || '',
        pontos: item?.pontos || 0,
        quantidade: qty as number,
        subtotal: (item?.pontos || 0) * (qty as number)
      };
    });

    const totalPointsPerPolicial = itemsList.reduce((acc, curr) => acc + curr.subtotal, 0);
    const totalGeneral = totalPointsPerPolicial * selectedPoliciais.length;

    return {
      itemsList,
      totalPointsPerPolicial,
      totalGeneral,
      policiaisCount: selectedPoliciais.length,
      itensCount: itemsList.length
    };
  }, [selectedItens, selectedPoliciais, itens]);

  const handleSave = () => {
    if (selectedPoliciais.length === 0 || Object.keys(selectedItens).length === 0) {
      alert('Selecione pelo menos um policial e um item de produtividade.');
      return;
    }

    const newLancamentos: Lancamento[] = [];
    const now = new Date().toISOString();

    selectedPoliciais.forEach(polId => {
      Object.entries(selectedItens).forEach(([itemId, qty]) => {
        const item = itens.find(i => i.id === itemId);
        if (item) {
          const pontosUnitarios = item.pontos;
          const pontosCalculados = pontosUnitarios * (qty as number);
          newLancamentos.push({
            id: crypto.randomUUID(),
            policialId: polId,
            itemId: itemId,
            quantidade: qty as number,
            pontosUnitarios,
            pontosCalculados,
            data: now,
            mesReferencia: selectedMonth,
            anoReferencia: selectedYear
          });
        }
      });
    });

    const existing = storage.getLancamentos();
    storage.setLancamentos([...existing, ...newLancamentos]);

    // Reset
    setSelectedPoliciais([]);
    setSelectedItens({});
    setShowPreview(false);
    alert('Lançamentos realizados com sucesso!');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header / Period */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Lançamento em Lote</h3>
          <p className="text-sm text-gray-500">Selecione os policiais e os itens para computar a produtividade</p>
        </div>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
          <Calendar size={16} className="text-gray-400" />
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer"
          >
            {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer"
          >
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Selection: Policiais */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[600px]">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h4 className="font-bold text-gray-900 flex items-center gap-2">
              <Users size={18} className="text-blue-600" />
              1. Selecionar Policiais ({selectedPoliciais.length})
            </h4>
            <button 
              onClick={() => setSelectedPoliciais(selectedPoliciais.length === policiais.length ? [] : policiais.map(p => p.id))}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              {selectedPoliciais.length === policiais.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {policiais.map(p => (
              <label 
                key={p.id} 
                className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedPoliciais.includes(p.id) 
                    ? 'border-[#141414] bg-gray-50 shadow-sm' 
                    : 'border-transparent hover:bg-gray-50'
                }`}
              >
                <input 
                  type="checkbox" 
                  checked={selectedPoliciais.includes(p.id)}
                  onChange={() => togglePolicial(p.id)}
                  className="w-5 h-5 rounded border-gray-300 text-[#141414] focus:ring-[#141414]"
                />
                <div>
                  <p className="font-bold text-sm text-gray-900">{p.posto} {p.nome}</p>
                  <p className="text-[10px] text-gray-400 font-mono">{p.matricula}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Selection: Itens */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[600px]">
          <div className="p-6 border-b border-gray-100">
            <h4 className="font-bold text-gray-900 flex items-center gap-2">
              <ListChecks size={18} className="text-emerald-600" />
              2. Selecionar Itens e Quantidades ({Object.keys(selectedItens).length})
            </h4>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {itens.map(item => {
              const isSelected = item.id in selectedItens;
              return (
                <div 
                  key={item.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isSelected ? 'border-emerald-500 bg-emerald-50/30' : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <label className="flex items-center gap-3 cursor-pointer flex-1">
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => toggleItem(item.id)}
                        className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <p className="font-bold text-sm text-gray-900 leading-tight">{item.nome}</p>
                        <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">{item.pontos} pts / un</p>
                      </div>
                    </label>
                    <div className={`flex items-center gap-1 bg-white border rounded-lg p-1 shadow-sm transition-all ${
                      isSelected ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-200 opacity-50 focus-within:opacity-100'
                    }`}>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          const current = selectedItens[item.id] || 0;
                          updateItemQty(item.id, current - 1);
                        }}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-md text-gray-500"
                      >
                        <Minus size={12} />
                      </button>
                      <input 
                        type="number" 
                        min="0"
                        value={selectedItens[item.id] || 0}
                        onChange={(e) => updateItemQty(item.id, Number(e.target.value))}
                        className="w-10 text-center border-none focus:ring-0 font-bold text-sm p-0 bg-transparent"
                      />
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          const current = selectedItens[item.id] || 0;
                          updateItemQty(item.id, current + 1);
                        }}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-md text-gray-500"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="mt-2 pt-2 border-t border-emerald-100 flex justify-between items-center">
                      <p className="text-[9px] text-gray-400 font-bold uppercase">Cálculo: {item.pontos} x {selectedItens[item.id]}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                        Subtotal: {(item.pontos * (selectedItens[item.id] || 0)).toFixed(1)} pts
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preview Section */}
      {showPreview && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#141414] text-white rounded-2xl shadow-2xl p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="text-emerald-400" />
              Prévia do Lançamento
            </h3>
            <button onClick={() => setShowPreview(false)} className="text-white/50 hover:text-white">
              <AlertCircle size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Policiais Selecionados</p>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-2">
                {selectedPoliciais.map(id => {
                  const p = policiais.find(pol => pol.id === id);
                  return <p key={id} className="text-sm font-medium">• {p?.posto} {p?.nome}</p>;
                })}
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Itens e Quantidades</p>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-2">
                {previewData.itemsList.map(item => (
                  <p key={item.id} className="text-sm font-medium flex justify-between">
                    <span>• {item.nome} (x{item.quantidade})</span>
                    <span className="text-emerald-400">{item.subtotal.toFixed(1)} pts</span>
                  </p>
                ))}
              </div>
            </div>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 flex flex-col justify-center items-center text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">Total por Policial</p>
              <p className="text-4xl font-black text-emerald-400 tracking-tighter">{previewData.totalPointsPerPolicial.toFixed(1)}</p>
              <p className="text-xs font-bold text-white/60 mt-1">PONTOS</p>
              <div className="w-full h-[1px] bg-white/10 my-4"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Total Geral da Operação</p>
              <p className="text-xl font-bold">{previewData.totalGeneral.toFixed(1)} pts</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setShowPreview(false)}
              className="flex-1 py-4 border border-white/20 rounded-xl font-bold hover:bg-white/5 transition-all"
            >
              Voltar e Ajustar
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-4 bg-emerald-500 text-white rounded-xl font-black text-lg hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
            >
              <Save size={20} />
              CONFIRMAR E SALVAR
            </button>
          </div>
        </motion.div>
      )}

      {/* Floating Action Bar */}
      {!showPreview && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-40">
          <div className="bg-[#141414] text-white rounded-2xl shadow-2xl p-4 flex items-center justify-between border border-white/10">
            <div className="flex items-center gap-6 px-4">
              <div className="text-center">
                <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Policiais</p>
                <p className="text-lg font-black">{selectedPoliciais.length}</p>
              </div>
              <div className="w-[1px] h-8 bg-white/10"></div>
              <div className="text-center">
                <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Itens</p>
                <p className="text-lg font-black">{previewData.itensCount}</p>
              </div>
              <div className="w-[1px] h-8 bg-white/10"></div>
              <div className="text-center">
                <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Total/Pol</p>
                <p className="text-lg font-black text-emerald-400">{previewData.totalPointsPerPolicial.toFixed(1)}</p>
              </div>
            </div>
            <button 
              disabled={selectedPoliciais.length === 0 || previewData.itensCount === 0}
              onClick={() => setShowPreview(true)}
              className="bg-white text-[#141414] px-8 py-3 rounded-xl font-black text-sm hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              PRÉVIA <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
