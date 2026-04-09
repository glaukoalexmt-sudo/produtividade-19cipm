import React, { useRef, useState } from 'react';
import { storage } from '../lib/storage';
import ConfirmModal from './ConfirmModal';
import { 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  FileJson,
  CheckCircle2,
  Info
} from 'lucide-react';

export default function Backup() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleExport = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_produtividade_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (storage.importData(content)) {
        setSuccessMessage('Dados importados com sucesso! A página será recarregada.');
        setIsSuccessModalOpen(true);
        setTimeout(() => window.location.reload(), 2000);
      } else {
        alert('Erro ao importar arquivo. Verifique se o formato está correto.');
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    setIsClearConfirmOpen(true);
  };

  const confirmClear = () => {
    storage.clearAll();
    setSuccessMessage('Todos os dados foram removidos. A página será recarregada.');
    setIsSuccessModalOpen(true);
    setTimeout(() => window.location.reload(), 2000);
  };

  const handleRestoreDefaults = () => {
    setIsRestoreConfirmOpen(true);
  };

  const confirmRestoreDefaults = () => {
    storage.getItens(); // This triggers default initialization if empty
    setSuccessMessage('Itens padrão restaurados.');
    setIsSuccessModalOpen(true);
    setTimeout(() => window.location.reload(), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-8">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
            <Database size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black tracking-tight">Gestão de Dados e Backup</h3>
            <p className="text-sm text-gray-500">Exporte seus dados para segurança ou transfira para outro computador</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Export */}
          <div className="p-6 rounded-2xl border border-gray-100 bg-gray-50 space-y-4 hover:border-blue-200 transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                <Download className="text-blue-600" size={20} />
              </div>
              <h4 className="font-bold text-gray-900">Exportar Dados</h4>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Gera um arquivo .JSON contendo todos os policiais, itens e histórico de lançamentos salvos neste navegador.
            </p>
            <button 
              onClick={handleExport}
              className="w-full py-3 bg-[#141414] text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
            >
              <FileJson size={18} />
              Baixar Backup JSON
            </button>
          </div>

          {/* Import */}
          <div className="p-6 rounded-2xl border border-gray-100 bg-gray-50 space-y-4 hover:border-emerald-200 transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                <Upload className="text-emerald-600" size={20} />
              </div>
              <h4 className="font-bold text-gray-900">Importar Dados</h4>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Restaura dados a partir de um arquivo de backup previamente exportado. Isso substituirá os dados atuais.
            </p>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImport} 
              accept=".json" 
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
            >
              <Upload size={18} />
              Selecionar Arquivo
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 space-y-6">
          <div className="flex items-center gap-2 text-rose-600 font-bold">
            <AlertTriangle size={18} />
            Zona de Perigo
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 rounded-xl border border-rose-100 bg-rose-50/30">
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-900">Limpar Tudo</p>
                <p className="text-[10px] text-gray-500 uppercase font-bold">Apaga todos os dados locais</p>
              </div>
              <button 
                onClick={handleClear}
                className="p-3 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 bg-gray-50/50">
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-900">Restaurar Padrões</p>
                <p className="text-[10px] text-gray-500 uppercase font-bold">Recarrega os itens iniciais</p>
              </div>
              <button 
                onClick={handleRestoreDefaults}
                className="p-3 text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-xl flex gap-3 items-start">
          <Info className="text-blue-600 shrink-0" size={20} />
          <p className="text-xs text-blue-800 leading-relaxed">
            <strong>Nota de Segurança:</strong> Este sistema funciona 100% localmente no seu navegador. Os dados não são enviados para nenhum servidor. Recomendamos realizar um backup semanal para evitar perda de dados caso o cache do navegador seja limpo.
          </p>
        </div>
      </div>

      <ConfirmModal
        isOpen={isClearConfirmOpen}
        onClose={() => setIsClearConfirmOpen(false)}
        onConfirm={confirmClear}
        title="LIMPEZA TOTAL"
        message="ATENÇÃO: Esta ação apagará TODOS os policiais, itens e lançamentos permanentemente do seu navegador. Você tem certeza absoluta?"
        confirmText="Sim, Apagar Tudo"
      />

      <ConfirmModal
        isOpen={isRestoreConfirmOpen}
        onClose={() => setIsRestoreConfirmOpen(false)}
        onConfirm={confirmRestoreDefaults}
        title="Restaurar Padrões"
        message="Deseja restaurar os itens de produtividade originais do sistema? Seus itens personalizados serão mantidos."
        confirmText="Restaurar"
        variant="warning"
      />

      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl shadow-2xl text-center space-y-4 max-w-sm w-full animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-black text-gray-900">Sucesso!</h3>
            <p className="text-gray-500 text-sm">{successMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Database(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}
