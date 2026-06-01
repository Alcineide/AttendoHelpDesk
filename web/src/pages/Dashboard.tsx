import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../services/api';
import { 
  HelpCircle, 
  Database, 
  BarChart3, 
  Calendar, 
  Wrench, 
  Laptop, 
  TrendingUp, 
  Users 
} from 'lucide-react';

interface DashboardProps {
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const navigate = useNavigate();

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Bom dia';
    if (hr < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const isStaff = user.tipoUsuario === 'Admin' || user.tipoUsuario === 'Atendente';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Greeting */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide">
          {getGreeting()}, {user.nome}!
        </h1>
        <p className="text-slate-400 mt-1">
          Bem-vindo ao Portal Corporativo. Veja um resumo do dia.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-blue-500/10 p-3 rounded-2xl text-blue-500 border border-blue-500/10">
            <HelpCircle size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Meus Chamados</span>
            <span className="text-2xl font-bold text-white">4</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-purple-500/10 p-3 rounded-2xl text-purple-500 border border-purple-500/10">
            <Calendar size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Salas Reservadas</span>
            <span className="text-2xl font-bold text-white">1</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-500 border border-emerald-500/10">
            <Laptop size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Recursos Ativos</span>
            <span className="text-2xl font-bold text-white">6</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-amber-500/10 p-3 rounded-2xl text-amber-500 border border-amber-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">SLA Mensal</span>
            <span className="text-2xl font-bold text-white">98.4%</span>
          </div>
        </div>
      </div>

      {/* Main Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Atendimento & Reservas Module Card */}
        <div className="glass-card p-8 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-300 group">
          <div>
            <div className="bg-blue-600/10 text-blue-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-blue-500/15 mb-6 group-hover:scale-110 transition-all duration-300">
              <Wrench size={24} />
            </div>
            <h3 className="text-xl font-bold text-white tracking-wide">Módulo Atendimento & Reservas</h3>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed">
              Solicite suporte de TI, reparações na infraestrutura e agende laboratórios, salas e recursos multimídia com validação de conflitos.
            </p>
          </div>
          <button 
            onClick={() => navigate('/atendimento')}
            className="w-fit mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md shadow-blue-600/10 active:scale-95"
          >
            Acessar Atendimento
          </button>
        </div>

        {/* Dynamic Legacy/Admin Cards */}
        {isStaff ? (
          <div className="grid grid-cols-1 gap-6">
            {/* Integrations Card */}
            <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center justify-between hover:border-emerald-500/30 transition-all duration-300 group">
              <div className="flex items-center space-x-4">
                <div className="bg-emerald-500/10 text-emerald-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-emerald-500/10 group-hover:scale-105 transition-all duration-300">
                  <Database size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Módulo Integração</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">Gere catracas, exporte conciliações contábeis e importações.</p>
                </div>
              </div>
              <button 
                onClick={() => navigate('/integracao')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700/50 transition-all duration-300"
              >
                Gerenciar
              </button>
            </div>

            {/* Managerial Card */}
            <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center justify-between hover:border-amber-500/30 transition-all duration-300 group">{/* Admin check */}
              <div className="flex items-center space-x-4">
                <div className="bg-amber-500/10 text-amber-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-amber-500/10 group-hover:scale-105 transition-all duration-300">
                  <BarChart3 size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Módulo Gerencial</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">Gráficos de inadimplência, receitas, despesas e dados acadêmicos.</p>
                </div>
              </div>
              <button 
                onClick={() => navigate('/gerencial')}
                disabled={user.tipoUsuario !== 'Admin'}
                className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all duration-300 ${
                  user.tipoUsuario === 'Admin'
                    ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700/50'
                    : 'bg-slate-900 text-slate-600 border-slate-900 cursor-not-allowed'
                }`}
              >
                Visualizar
              </button>
            </div>
          </div>
        ) : (
          /* Student Info Card if not staff */
          <div className="glass-card p-8 rounded-3xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="bg-indigo-600/10 text-indigo-400 w-12 h-12 rounded-2xl flex items-center justify-center border border-indigo-500/15 mb-6">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-wide">Área do Acadêmico</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                Este espaço permite que você acompanhe o calendário escolar, confira salas disponíveis para estudo em grupo e abra solicitações para o laboratório ou secretaria.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Unidade: FACDO</span>
              <span>Matrícula: {user.codAcademico}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
