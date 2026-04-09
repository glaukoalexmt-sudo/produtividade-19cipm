import React, { useState, useMemo } from 'react';
import { storage } from '../lib/storage';
import { Printer, Calendar, FileText, Download } from 'lucide-react';

export default function Relatorios() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const lancamentos = storage.getLancamentos();
  const policiais = storage.getPoliciais();
  const itens = storage.getItens();

  const reportData = useMemo(() => {
    const filteredLancamentos = lancamentos.filter(l => l.mesReferencia === selectedMonth && l.anoReferencia === selectedYear);
    
    // Ranking
    const pointsByPolicial: Record<string, number> = {};
    filteredLancamentos.forEach(l => {
      pointsByPolicial[l.policialId] = (pointsByPolicial[l.policialId] || 0) + l.pontosCalculados;
    });

    const ranking = policiais
      .map(p => ({
        ...p,
        totalPontos: pointsByPolicial[p.id] || 0
      }))
      .filter(p => p.totalPontos > 0)
      .sort((a, b) => b.totalPontos - a.totalPontos);

    // Totals by item
    const totalsByItem: Record<string, { nome: string, total: number, pontos: number }> = {};
    filteredLancamentos.forEach(l => {
      if (!totalsByItem[l.itemId]) {
        const item = itens.find(i => i.id === l.itemId);
        totalsByItem[l.itemId] = { nome: item?.nome || 'Desconhecido', total: 0, pontos: 0 };
      }
      totalsByItem[l.itemId].total += l.quantidade;
      totalsByItem[l.itemId].pontos += l.pontosCalculados;
    });

    const totalGeralPontos = filteredLancamentos.reduce((acc, curr) => acc + curr.pontosCalculados, 0);
    const totalGeralLancamentos = filteredLancamentos.length;

    return {
      ranking,
      totalsByItem: Object.values(totalsByItem).sort((a, b) => b.total - a.total),
      totalGeralPontos,
      totalGeralLancamentos
    };
  }, [lancamentos, policiais, itens, selectedMonth, selectedYear]);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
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
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg"
        >
          <Printer size={18} />
          Imprimir Relatório
        </button>
      </div>

      {/* Report Content */}
      <div id="printable-report" className="bg-white p-12 rounded-2xl border border-gray-200 shadow-sm space-y-12 print:shadow-none print:border-none print:p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#141414] pb-6">
          <div className="flex items-center gap-4">
            <img src="https://picsum.photos/seed/police/128/128" alt="Logo" className="w-16 h-16 object-contain" referrerPolicy="no-referrer" />
            <div>
              <h1 className="text-2xl font-black tracking-tighter">19ª CIPM - QUERÊNCIA</h1>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Polícia Militar do Estado de Mato Grosso</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-black uppercase tracking-tight">Relatório de Produtividade</h2>
            <p className="text-sm font-bold text-gray-500">{months[selectedMonth]} / {selectedYear}</p>
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-2 gap-8">
          <div className="p-6 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total de Pontos no Período</p>
            <p className="text-3xl font-black text-gray-900">{reportData.totalGeralPontos.toFixed(1)} <span className="text-sm font-bold text-gray-400">PTS</span></p>
          </div>
          <div className="p-6 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total de Lançamentos</p>
            <p className="text-3xl font-black text-gray-900">{reportData.totalGeralLancamentos} <span className="text-sm font-bold text-gray-400">UN</span></p>
          </div>
        </div>

        {/* Ranking Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-black uppercase tracking-tight border-b border-gray-200 pb-2">Classificação por Pontuação</h3>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="py-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Pos</th>
                <th className="py-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Policial</th>
                <th className="py-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Matrícula</th>
                <th className="py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Pontuação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reportData.ranking.length > 0 ? reportData.ranking.map((p, index) => (
                <tr key={p.id}>
                  <td className="py-3 font-bold text-sm">{index + 1}º</td>
                  <td className="py-3 font-bold text-sm">{p.posto} {p.nome}</td>
                  <td className="py-3 text-sm font-mono text-gray-500">{p.matricula}</td>
                  <td className="py-3 text-right font-black text-sm">{p.totalPontos.toFixed(1)} pts</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400 italic">Sem dados para o período.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Items Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-black uppercase tracking-tight border-b border-gray-200 pb-2">Produtividade por Tipo de Item</h3>
          <div className="grid grid-cols-2 gap-x-12 gap-y-2">
            {reportData.totalsByItem.map(item => (
              <div key={item.nome} className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm font-medium text-gray-700">{item.nome}</span>
                <div className="flex gap-4">
                  <span className="text-xs font-bold text-gray-400">{item.total} un</span>
                  <span className="text-sm font-black text-gray-900">{item.pontos.toFixed(1)} pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-20 flex flex-col items-center gap-12">
          <div className="w-full grid grid-cols-2 gap-20">
            <div className="text-center">
              <div className="border-t border-gray-400 pt-2">
                <p className="text-xs font-bold uppercase">Responsável pelo Lançamento</p>
                <p className="text-[10px] text-gray-500">19ª CIPM - Querência</p>
              </div>
            </div>
            <div className="text-center">
              <div className="border-t border-gray-400 pt-2">
                <p className="text-xs font-bold uppercase">Comandante da Unidade</p>
                <p className="text-[10px] text-gray-500">19ª CIPM - Querência</p>
              </div>
            </div>
          </div>
          <p className="text-[8px] text-gray-400 uppercase tracking-widest">Documento gerado eletronicamente em {new Date().toLocaleString('pt-BR')}</p>
        </div>
      </div>
    </div>
  );
}
