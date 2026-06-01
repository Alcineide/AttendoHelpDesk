import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, Users, Percent, ShieldCheck } from 'lucide-react';

export const Gerencial: React.FC = () => {
  
  // Data 1: Receita vs Despesa (DRE)
  const drdData = [
    { mes: 'Jan', receita: 120000, despesa: 95000 },
    { mes: 'Fev', receita: 150000, despesa: 98000 },
    { mes: 'Mar', receita: 140000, despesa: 102000 },
    { mes: 'Abr', receita: 180000, despesa: 110000 },
    { mes: 'Mai', receita: 220000, despesa: 115000 },
    { mes: 'Jun', receita: 200000, despesa: 118000 },
  ];

  // Data 2: Inadimplência por Curso
  const inadimplenciaData = [
    { name: 'Direito', value: 12 },
    { name: 'Administração', value: 8 },
    { name: 'Sistemas de Informação', value: 5 },
    { name: 'Psicologia', value: 9 },
    { name: 'Teologia', value: 2 },
  ];

  // Data 3: Crescimento de Matrículas
  const matriculasData = [
    { ano: '2022', matriculas: 1100 },
    { ano: '2023', matriculas: 1250 },
    { ano: '2024', matriculas: 1320 },
    { ano: '2025', matriculas: 1480 },
    { ano: '2026', matriculas: 1650 },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide">Módulo Gerencial</h1>
        <p className="text-slate-400 mt-1">
          Indicadores de desempenho financeiro, acadêmico e de ocupação institucional.
        </p>
      </div>

      {/* Highlights Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-400 border border-emerald-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Superávit Semestral</span>
            <span className="text-2xl font-bold text-white">R$ 382.400,00</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-blue-500/10 p-3 rounded-2xl text-blue-400 border border-blue-500/10">
            <Users size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Total Alunos Ativos</span>
            <span className="text-2xl font-bold text-white">1.650</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/5 flex items-center space-x-4">
          <div className="bg-red-500/10 p-3 rounded-2xl text-red-400 border border-red-500/10">
            <Percent size={24} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">Inadimplência Média</span>
            <span className="text-2xl font-bold text-white">7.2%</span>
          </div>
        </div>
      </div>

      {/* Charts Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Revenue vs Expense Area Chart */}
        <div className="lg:col-span-8 glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white">Demonstrativo de Receita vs Despesa (DRE)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={drdData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDespesa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="mes" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Area type="monotone" dataKey="receita" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorReceita)" name="Receita Bruta" />
                <Area type="monotone" dataKey="despesa" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorDespesa)" name="Despesa" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Default rate by course */}
        <div className="lg:col-span-4 glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white">Inadimplência por Curso (%)</h3>
          <div className="h-64 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={inadimplenciaData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {inadimplenciaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
            {inadimplenciaData.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                <span className="truncate">{item.name} ({item.value}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Matrículas Bar Chart */}
        <div className="lg:col-span-12 glass-card p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white">Histórico de Matrículas (Alunos Ativos)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={matriculasData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="ano" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Bar dataKey="matriculas" fill="#6366f1" radius={[10, 10, 0, 0]} name="Alunos Matriculados" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
