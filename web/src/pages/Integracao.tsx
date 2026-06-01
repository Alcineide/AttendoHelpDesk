import React, { useState } from 'react';
import { 
  Database, 
  RefreshCw, 
  UploadCloud, 
  FileCheck, 
  ArrowRight, 
  AlertCircle,
  CheckCircle,
  Activity
} from 'lucide-react';

export const Integracao: React.FC = () => {
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Mock data representing catracas database access
  const [catracas, setCatracas] = useState([
    { nome: 'Catraca Entrada Principal', ip: '192.168.10.15', status: 'Online', acessos: 1420, ultimaSinc: 'Hoje, 17:30' },
    { nome: 'Catraca Entrada Biblioteca', ip: '192.168.10.16', status: 'Online', acessos: 521, ultimaSinc: 'Hoje, 17:28' },
    { nome: 'Catraca Bloco B (Laboratórios)', ip: '192.168.10.17', status: 'Online', acessos: 320, ultimaSinc: 'Hoje, 17:15' },
    { nome: 'Catraca Estacionamento Alunos', ip: '192.168.10.18', status: 'Offline', acessos: 840, ultimaSinc: 'Ontem, 22:00' },
  ]);

  const handleSyncCatracas = () => {
    setSyncing(true);
    setSuccessMsg(null);
    setTimeout(() => {
      setSyncing(false);
      setSuccessMsg('Sincronização com banco DMPACESSOII concluída!');
      setCatracas(prev => 
        prev.map(c => ({
          ...c,
          status: 'Online', // reativa estacionamento para testes
          acessos: c.acessos + Math.floor(Math.random() * 50),
          ultimaSinc: 'Agora mesmo'
        }))
      );
    }, 2000);
  };

  const handleSpreadsheetUpload = (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setSuccessMsg(null);
    setTimeout(() => {
      setUploading(false);
      setSuccessMsg('Conciliação contábil processada: 142 divergências identificadas e corrigidas.');
    }, 2500);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide">Módulo de Integração</h1>
        <p className="text-slate-400 mt-1">
          Gerencie e monitore integrações de hardware e processamentos contábeis corporativos.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl text-sm flex items-center space-x-2">
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Catracas Integration */}
        <div className="lg:col-span-7 glass-card p-6 rounded-3xl border border-white/5 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <Activity className="text-blue-500" size={22} />
              <h3 className="text-lg font-bold text-white">Integração Catracas (Acessos)</h3>
            </div>
            <button
              onClick={handleSyncCatracas}
              disabled={syncing}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/40 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all duration-300"
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
              <span>Sincronizar Catracas</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-900/40 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Equipamento</th>
                  <th className="py-3 px-4">Endereço IP</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Acessos Hoje</th>
                  <th className="py-3 px-4">Última Sinc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {catracas.map((catraca, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/20">
                    <td className="py-4 px-4 font-semibold text-white">{catraca.nome}</td>
                    <td className="py-4 px-4 font-mono text-slate-400 text-xs">{catraca.ip}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        catraca.status === 'Online' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {catraca.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center text-slate-200">{catraca.acessos}</td>
                    <td className="py-4 px-4 text-xs text-slate-500">{catraca.ultimaSinc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Spreadsheet Corrections */}
        <div className="lg:col-span-5 glass-card p-6 rounded-3xl border border-white/5 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <UploadCloud className="text-blue-500" size={22} />
              <h3 className="text-lg font-bold text-white">Importador de Planilhas Contábeis</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">Correção e conciliação de arquivos de cobrança SEIDECIDIR / Banco.</p>
          </div>

          <form onSubmit={handleSpreadsheetUpload} className="space-y-6">
            {/* File Dropzone */}
            <div className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-6 text-center transition-all duration-300 bg-slate-900/25 cursor-pointer group">
              <div className="flex flex-col items-center space-y-2">
                <FileCheck size={36} className="text-slate-500 group-hover:text-blue-500 transition-all duration-300" />
                <span className="text-sm font-semibold text-slate-300">Escolha o arquivo (.xlsx)</span>
                <span className="text-xs text-slate-500">Arraste os arquivos de fechamento contábil aqui</span>
              </div>
            </div>

            <div className="bg-slate-900/60 p-4 border border-slate-800 rounded-2xl space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Regras de Processamento</h4>
              <div className="flex items-start space-x-2 text-xs text-slate-500">
                <ArrowRight size={14} className="mt-0.5 shrink-0" />
                <span>Valida correspondência de CPFs com a base acadêmica GIZ.</span>
              </div>
              <div className="flex items-start space-x-2 text-xs text-slate-500">
                <ArrowRight size={14} className="mt-0.5 shrink-0" />
                <span>Corrige erros de arredondamento de parcelas contábeis.</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/40 text-white py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center space-x-2"
            >
              {uploading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Conciliando e Corrigindo dados...</span>
                </>
              ) : (
                <span>Processar Fechamento</span>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
