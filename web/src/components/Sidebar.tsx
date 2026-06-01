import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, User } from '../services/api';
import { 
  LayoutDashboard, 
  HelpCircle, 
  Database, 
  BarChart3, 
  LogOut, 
  User as UserIcon,
  Shield,
  Activity
} from 'lucide-react';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard size={20} />,
      roles: ['Aluno', 'Professor', 'Funcionario', 'Atendente', 'Admin']
    },
    {
      name: 'Atendimento & Reservas',
      path: '/atendimento',
      icon: <HelpCircle size={20} />,
      roles: ['Aluno', 'Professor', 'Funcionario', 'Atendente', 'Admin']
    },
    {
      name: 'Integrações',
      path: '/integracao',
      icon: <Database size={20} />,
      roles: ['Admin', 'Atendente'] // Apenas gestores/suporte
    },
    {
      name: 'Módulo Gerencial',
      path: '/gerencial',
      icon: <BarChart3 size={20} />,
      roles: ['Admin'] // Apenas diretores e administradores
    }
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user.tipoUsuario));

  return (
    <aside className="w-64 h-screen glass border-r border-slate-800 flex flex-col justify-between text-slate-300">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg tracking-wider">ATTENDO</h1>
            <span className="text-xs text-blue-400 font-semibold uppercase">Portal Corp</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-6 px-4 space-y-2">
          {filteredItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-blue-600/25 text-white border-l-4 border-blue-500 font-medium' 
                    : 'hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <span className={isActive ? 'text-blue-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Session Info & Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/30">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white border border-slate-700">
            {user.tipoUsuario === 'Admin' ? <Shield size={18} className="text-amber-500" /> : <UserIcon size={18} className="text-blue-400" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user.nome}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{user.tipoUsuario}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-800/80 hover:bg-red-950/40 hover:text-red-400 rounded-xl transition-all duration-300 border border-slate-700/50"
        >
          <LogOut size={16} />
          <span className="text-sm font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
};
