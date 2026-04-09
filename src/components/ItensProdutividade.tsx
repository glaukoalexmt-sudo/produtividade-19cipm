import React, { useState } from 'react';
import { storage } from '../lib/storage';
import { ItemProdutividade } from '../types';
import ConfirmModal from './ConfirmModal';
import { Plus, Edit2, Trash2, X, Check, ListPlus } from 'lucide-react';

export default function ItensProdutividade() {
  const [itens, setItens] = useState<ItemProdutividade[]>(storage.getItens());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemProdutividade | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<ItemProdutividade, 'id'>>({
    nome: '',
    pontos: 1,
    ativo: true,
    observacao: ''
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: ItemProdutividade[];
    if (editingItem) {
      updated = itens.map(i => i.id === editingItem.id ? { ...formData, id: i.id } : i);
    } else {
      const newItem: ItemProdutividade = {
        ...formData,
        id: crypto.randomUUID()
      };
      updated = [...itens, newItem];
    }
    setItens(updated);
    storage.setItens(updated);
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (id.startsWith('default-')) {
      alert('Itens padrão não podem ser excluídos, apenas inativados.');
      return;
    }
    setItemToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const updated = itens.filter(i => i.id !== itemToDelete);
    setItens(updated);
    storage.setItens(updated);
    setItemToDelete(null);
  };

  const openModal = (item?: ItemProdutividade) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        nome: item.nome,
        pontos: item.pontos,
        ativo: item.ativo,
        observacao: item.observacao || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        nome: '',
        pontos: 1,
        ativo: true,
        observacao: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-black/10"
        >
          <ListPlus size={18} />
          Novo Item
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Item de Produtividade</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Pontuação</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {itens.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{item.nome}</p>
                    {item.observacao && <p className="text-xs text-gray-400">{item.observacao}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-black text-sm">
                      {item.pontos} pts
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      item.ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {item.ativo ? <Check size={10} /> : <X size={10} />}
                      {item.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <button 
                        onClick={() => openModal(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      {!item.id.startsWith('default-') && (
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#141414] text-white p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">
                {editingItem ? 'Editar Item' : 'Novo Item'}
              </h3>
              <button onClick={closeModal} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nome do Item</label>
                <input
                  required
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none font-bold"
                  placeholder="Ex: Apreensão de Arma"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Pontuação</label>
                <input
                  required
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={formData.pontos}
                  onChange={(e) => setFormData({ ...formData, pontos: Number(e.target.value) })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Observação (Opcional)</label>
                <textarea
                  value={formData.observacao}
                  onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#141414] outline-none resize-none h-24"
                  placeholder="Detalhes sobre a pontuação..."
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
                <label htmlFor="ativo" className="text-sm font-bold text-gray-700 select-none">Item Ativo</label>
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
                  {editingItem ? 'Salvar Alterações' : 'Criar Item'}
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
        title="Excluir Item"
        message="Tem certeza que deseja excluir este item de produtividade? Lançamentos existentes que utilizam este item não serão afetados, mas o item não estará mais disponível para novos lançamentos."
        confirmText="Excluir"
      />
    </div>
  );
}
