import React, { useState, useMemo } from 'react';
import { storage } from '../lib/storage';
import { RankingItem } from '../types';
import { Trophy, Calendar, Filter, Medal, Award, Star } from 'lucide-react';

export default function Ranking() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [onlyActive, setOnlyActive] = useState(true);

  const lancamentos = storage.getLancamentos();
  const policiais = storage.getPoliciais();

  const ranking = useMemo(() => {
    const filteredLancamentos = lancamentos.filter(l => l.mesReferencia === selectedMonth && l.anoReferencia === selectedYear);
    const filteredPoliciais = onlyActive ? policiais.filter(p => p.ativo) : policiais;

    const pointsByPolicial: Record<string, { points: number, items: number, launches: number }> = {};
    
    filteredLancamentos.forEach(l => {
      if (!pointsByPolicial[l.policialId]) {
        pointsByPolicial[l.policialId] = { points: 0, items: 0, launches: 0 };
      }
      pointsByPolicial[l.policialId].points += l.pontosCalculados;
      pointsByPolicial[l.policialId].items += l.quantidade;
      pointsByPolicial[l.policialId].launches += 1;
    });

    return filteredPoliciais.map(p => {
      const stats = pointsByPolicial[p.id] || { points: 0, items: 0, launches: 0 };
      return {
        policialId: p.id,
        nome: p.nome,
        posto: p.posto,
        matricula: p.matricula,
        totalPontos: stats.points,
        totalItens: stats.items,
        totalLancamentos: stats.launches
      };
    }).sort((a, b) => b.totalPontos - a.totalPontos).map((item, index) => ({
      ...item,
      posicao: index + 1
    }));
  }, [lancamentos, policiais, selectedMonth, selectedYear, onlyActive]);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  const podium = ranking.slice(0, 3);
  const rest = ranking.slice(3);

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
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
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={onlyActive}
              onChange={(e) => setOnlyActive(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#141414] focus:ring-[#141414]"
            />
            <span className="text-xs font-bold text-gray-600">Somente Ativos</span>
          </label>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Período de Referência</p>
          <p className="text-sm font-bold text-gray-900">{months[selectedMonth]} de {selectedYear}</p>
        </div>
      </div>

      {/* Podium */}
      {podium.length > 0 && podium[0].totalPontos > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {/* 2nd Place */}
          <div className="order-2 md:order-1">
            {podium[1] && (
              <PodiumCard item={podium[1]} position={2} color="slate" icon={<Award size={32} className="text-slate-400" />} />
            )}
          </div>
          {/* 1st Place */}
          <div className="order-1 md:order-2">
            <PodiumCard item={podium[0]} position={1} color="amber" icon={<Trophy size={48} className="text-amber-500" />} />
          </div>
          {/* 3rd Place */}
          <div className="order-3 md:order-3">
            {podium[2] && (
              <PodiumCard item={podium[2]} position={3} color="orange" icon={<Medal size={32} className="text-orange-400" />} />
            )}
          </div>
        </div>
      )}

      {/* Full Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Classificação Completa</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Posição</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Policial</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Matrícula</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Itens</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Lanç.</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Total Pontos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {ranking.map((item) => (
                <tr key={item.policialId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      item.posicao === 1 ? 'bg-amber-100 text-amber-700' : 
                      item.posicao === 2 ? 'bg-slate-100 text-slate-700' :
                      item.posicao === 3 ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {item.posicao}º
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{item.posto} {item.nome}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{item.matricula}</td>
                  <td className="px-6 py-4 text-center text-sm font-medium text-gray-600">{item.totalItens}</td>
                  <td className="px-6 py-4 text-center text-sm font-medium text-gray-600">{item.totalLancamentos}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full font-black text-sm ${
                      item.totalPontos > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-400'
                    }`}>
                      {item.totalPontos.toFixed(1)} pts
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PodiumCard({ item, position, color, icon }: { item: RankingItem, position: number, color: string, icon: React.ReactNode }) {
  const colorClasses: Record<string, string> = {
    amber: 'border-amber-200 bg-gradient-to-b from-amber-50 to-white h-64',
    slate: 'border-slate-200 bg-gradient-to-b from-slate-50 to-white h-56',
    orange: 'border-orange-200 bg-gradient-to-b from-orange-50 to-white h-48',
  };

  return (
    <div className={`relative flex flex-col items-center justify-center p-6 rounded-3xl border-2 shadow-lg ${colorClasses[color]}`}>
      <div className="absolute -top-6 bg-white p-2 rounded-full shadow-md border-2 border-inherit">
        {icon}
      </div>
      <div className="mt-4 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">{position}º LUGAR</p>
        <h4 className="text-lg font-black text-gray-900 leading-tight">{item.posto}</h4>
        <h4 className="text-xl font-black text-gray-900 leading-tight">{item.nome.split(' ')[0]}</h4>
        <p className="text-xs text-gray-500 font-mono mt-1">{item.matricula}</p>
        <div className="mt-4 inline-flex items-center px-4 py-2 rounded-2xl bg-white border border-inherit shadow-sm">
          <span className="text-2xl font-black text-gray-900">{item.totalPontos.toFixed(1)}</span>
          <span className="ml-1 text-[10px] font-black uppercase text-gray-400">PTS</span>
        </div>
      </div>
    </div>
  );
}
