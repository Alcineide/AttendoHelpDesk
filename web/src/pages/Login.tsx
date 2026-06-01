import React, { useState } from 'react';
import { api } from '../services/api';
import { Activity, Lock, User, AlertCircle, Loader } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.request<any>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ usuario: username, senha: password }),
      });
      api.setSession(response.token, response.usuario);
      onLoginSuccess(response.token, response.usuario);
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar ao servidor de login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center relative overflow-hidden px-4">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full filter blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-[100px] animate-pulse delay-700"></div>

      <div className="w-full max-w-md glass p-8 rounded-3xl relative z-10 shadow-2xl border border-white/5">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600/20 p-4 rounded-2xl text-blue-500 mb-4 border border-blue-500/20 shadow-lg shadow-blue-500/10">
            <Activity size={36} />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Portal Attendo</h2>
          <p className="text-sm text-slate-400 mt-1">Utilize suas credenciais acadêmicas do SEI</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-2xl text-xs flex items-center space-x-2 mb-6">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Usuário / Matrícula
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <User size={18} />
              </span>
              <input
                type="text"
                placeholder="Ex: prof.orione ou 12493"
                value={username}
                onChange={e => setUsername(e.target.value)}
                disabled={loading}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Senha
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <Lock size={18} />
              </span>
              <input
                type="password"
                placeholder="Sua senha de acesso"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-2xl py-4 font-semibold text-sm transition-all duration-300 flex items-center justify-center space-x-2 mt-4 shadow-lg shadow-blue-600/20 active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin" />
                <span>Autenticando...</span>
              </>
            ) : (
              <span>Entrar</span>
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-500">
          <p>© 2026 Fundação Educacional Dom Orione</p>
        </div>
      </div>
    </div>
  );
};
