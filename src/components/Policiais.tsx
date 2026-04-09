import React, { useState, useMemo } from 'react';
import { storage } from '../lib/storage';
import { Policial, PostoGraduacao } from '../types';
import ConfirmModal from './ConfirmModal';
import { Plus, Search, Edit2, Trash2, UserPlus, X, Check } from 'lucide-react';

const POSTOS: PostoGraduacao[] = [
  'Cel', 'Ten Cel', 'Maj', 'Cap', '1º Ten', '2º Ten', 'Asp', 
  'Sub Ten', '1º Sgt', '2º Sgt', '3º Sgt', 'Cb', 'Sd'
];

export default function Policiais() {
  const [policiais, setPoliciais] = useState<Policial[]>(storage.getPoliciais());
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicial, setEditingPolicial] = useState<Policial | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [policialToDelete, setPolicialToDelete] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Omit<Policial, 'id'>>({
    nome: '',
    posto: 'Sd',
    matricula: '',
    unidade: '19ª CIPM de Querência',
    ativo: true
  });

  const filteredPoliciais = useMemo(() => {
    return policiais.filter(p => 
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.matricula.includes(searchTerm)
    ).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [policiais, searchTerm]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: Policial[];
    if (editingPolicial) {
      updated = policiais.map(p => p.id === editingPolicial.id ? { ...formData, id: p.id } : p);
    } else {
      const newPolicial: Policial = {
        ...formData,
        id: crypto.randomUUID()
      };
      updated = [...policiais, newPolicial];
    }
    setPoliciais(updated);
    storage.setPoliciais(updated);
    closeModal();
  };

  const handleDelete = (id: string) => {
    setPolicialToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!policialToDelete) return;
    const updated = policiais.filter(p => p.id !== policialToDelete);
    setPoliciais(updated);
    storage.setPoliciais(updated);
    setPolicialToDelete(null);
  };

  const openModal = (p?: Policial) => {
    if (p) {
      setEditingPolicial(p);
      setFormData({
        nome: p.nome,
        posto: p.posto,
        matricula: p.matricula,
        unidade: p.unidade,
        ativo: p.ativo
      });
    } else {
      setEditingPolicial(null);
      setFormData({
        nome: '',
        posto: 'Sd',
        matricula: '',
        unidade: '19ª CIPM de Querência',
        ativo: true
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPolicial(null);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Pesquisar por nome ou matrícula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] focus:border-transparent outline-none transition-all"
          />
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 bg-[#141414] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-black/10"
        >
          <UserPlus size={18} />
          Cadastrar Policial
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Posto/Grad</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Nome Completo</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Matrícula</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPoliciais.length > 0 ? filteredPoliciais.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-800 text-xs font-bold">
                      {p.posto}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{p.nome}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{p.unidade}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{p.matricula}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      p.ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {p.ativo ? <Check size={10} /> : <X size={10} />}
                      {p.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <button 
                        onClick={() => openModal(p)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                    Nenhum policial encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#141414] text-white p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">
                {editingPolicial ? 'Editar Policial' : 'Novo Policial'}
              </h3>
              <button onClick={closeModal} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Posto/Graduação</label>
                  <select
                    required
                    value={formData.posto}
                    onChange={(e) => setFormData({ ...formData, posto: e.target.value as PostoGraduacao })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none font-bold"
                  >
                    {POSTOS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Matrícula</label>
                  <input
                    required
                    type="text"
                    value={formData.matricula}
                    onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none font-mono"
                    placeholder="000.000-0"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nome Completo</label>
                <input
                  required
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none font-bold"
                  placeholder="Ex: João da Silva"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Unidade</label>
                <input
                  required
                  type="text"
                  value={formData.unidade}
                  onChange={(e) => setFormData({ ...formData, unidade: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="ativo"
                  checked={formData.ativo}
                  onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-[#141414] focus:ring-[#141414]"
                />
                <label htmlFor="ativo" className="text-sm font-bold text-gray-700 select-none">Policial Ativo</label>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-[#141414] text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-black/10"
                >
                  {editingPolicial ? 'Salvar Alterações' : 'Cadastrar Policial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Policial"
        message="Tem certeza que deseja excluir este policial? Todos os lançamentos vinculados a ele permanecerão no histórico, mas o policial não aparecerá mais nas listas."
        confirmText="Excluir"
      />
    </div>
  );
}
