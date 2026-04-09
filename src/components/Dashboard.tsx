import React, { useMemo } from 'react';
import { storage } from '../lib/storage';
import { Lancamento, RankingItem } from '../types';
import { 
  TrendingUp, 
  Users, 
  ClipboardCheck, 
  Award, 
  BarChart3,
  Calendar,
  Trophy
} from 'lucide-react';

interface DashboardProps {
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (m: number) => void;
  onYearChange: (y: number) => void;
}

export default function Dashboard({ selectedMonth, selectedYear, onMonthChange, onYearChange }: DashboardProps) {
  const lancamentos = storage.getLancamentos();
  const policiais = storage.getPoliciais();
  const itens = storage.getItens();

  const filteredLancamentos = useMemo(() => {
    return lancamentos.filter(l => l.mesReferencia === selectedMonth && l.anoReferencia === selectedYear);
  }, [lancamentos, selectedMonth, selectedYear]);

  const stats = useMemo(() => {
    const totalPoints = filteredLancamentos.reduce((acc, curr) => acc + curr.pontosCalculados, 0);
    const totalLancamentos = filteredLancamentos.length;
    const uniquePoliciais = new Set(filteredLancamentos.map(l => l.policialId)).size;

    // Best officer
    const pointsByPolicial: Record<string, number> = {};
    filteredLancamentos.forEach(l => {
      pointsByPolicial[l.policialId] = (pointsByPolicial[l.policialId] || 0) + l.pontosCalculados;
    });
    const bestPolicialId = Object.entries(pointsByPolicial).sort((a, b) => b[1] - a[1])[0]?.[0];
    const bestPolicial = policiais.find(p => p.id === bestPolicialId);

    // Most common item
    const countByItem: Record<string, number> = {};
    filteredLancamentos.forEach(l => {
      countByItem[l.itemId] = (countByItem[l.itemId] || 0) + l.quantidade;
    });
    const mostCommonItemId = Object.entries(countByItem).sort((a, b) => b[1] - a[1])[0]?.[0];
    const mostCommonItem = itens.find(i => i.id === mostCommonItemId);

    // Ranking top 5
    const ranking: RankingItem[] = Object.entries(pointsByPolicial).map(([id, points]) => {
      const p = policiais.find(pol => pol.id === id);
      const pLancamentos = filteredLancamentos.filter(l => l.policialId === id);
      return {
        policialId: id,
        nome: p?.nome || 'Desconhecido',
        posto: p?.posto || '',
        matricula: p?.matricula || '',
        totalPontos: points,
        totalItens: pLancamentos.reduce((acc, curr) => acc + curr.quantidade, 0),
        totalLancamentos: pLancamentos.length
      };
    }).sort((a, b) => b.totalPontos - a.totalPontos).slice(0, 5);

    return {
      totalPoints,
      totalLancamentos,
      uniquePoliciais,
      bestPolicial,
      mostCommonItem,
      ranking
    };
  }, [filteredLancamentos, policiais, itens]);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  return (
    <div className="space-y-8">
      {/* Header with Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Resumo de Produtividade</h3>
          <p className="text-sm text-gray-500">Visualize o desempenho geral da unidade</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <Calendar size={16} className="text-gray-400" />
            <select 
              value={selectedMonth} 
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer"
            >
              {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select 
              value={selectedYear} 
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total de Pontos" 
          value={stats.totalPoints} 
          icon={<TrendingUp className="text-emerald-600" />} 
          color="emerald"
        />
        <StatCard 
          title="Lançamentos no Mês" 
          value={stats.totalLancamentos} 
          icon={<ClipboardCheck className="text-blue-600" />} 
          color="blue"
        />
        <StatCard 
          title="Policiais Ativos" 
          value={stats.uniquePoliciais} 
          icon={<Users className="text-purple-600" />} 
          color="purple"
        />
        <StatCard 
          title="Policial Destaque" 
          value={stats.bestPolicial ? `${stats.bestPolicial.posto} ${stats.bestPolicial.nome.split(' ')[0]}` : '---'} 
          icon={<Award className="text-amber-600" />} 
          color="amber"
          subtitle={stats.bestPolicial ? `Matrícula: ${stats.bestPolicial.matricula}` : ''}
        />
        <StatCard 
          title="Item mais Lançado" 
          value={stats.mostCommonItem?.nome || '---'} 
          icon={<BarChart3 className="text-rose-600" />} 
          color="rose"
        />
      </div>

      {/* Top 5 Ranking */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Trophy size={20} className="text-amber-500" />
            Top 5 - Ranking Mensal
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Posição</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Policial</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400">Matrícula</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Pontuação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.ranking.length > 0 ? stats.ranking.map((item, index) => (
                <tr key={item.policialId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-amber-100 text-amber-700' : 
                      index === 1 ? 'bg-slate-100 text-slate-700' :
                      index === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {index + 1}º
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{item.posto} {item.nome}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{item.matricula}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-black text-sm">
                      {item.totalPontos} pts
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">
                    Nenhum lançamento registrado para este período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, subtitle }: { title: string, value: string | number, icon: React.ReactNode, color: string, subtitle?: string }) {
  const colorClasses: Record<string, string> = {
    emerald: 'bg-emerald-50 border-emerald-100',
    blue: 'bg-blue-50 border-blue-100',
    purple: 'bg-purple-50 border-purple-100',
    amber: 'bg-amber-50 border-amber-100',
    rose: 'bg-rose-50 border-rose-100',
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-start justify-between group hover:border-gray-300 transition-all">
      <div className="space-y-1">
        <p className="text-xs font-black uppercase tracking-widest text-gray-400">{title}</p>
        <h4 className="text-2xl font-black text-gray-900 tracking-tight">{value}</h4>
        {subtitle && <p className="text-[10px] text-gray-500 font-medium">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl border ${colorClasses[color]}`}>
        {icon}
      </div>
    </div>
  );
}
