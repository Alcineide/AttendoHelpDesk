import React, { useState, useEffect } from 'react';
import { api, User } from '../services/api';
import { 
  HelpCircle, 
  Plus, 
  Calendar, 
  MessageSquare, 
  FileText, 
  Clock, 
  Check, 
  X, 
  Paperclip, 
  CheckCircle,
  AlertTriangle,
  UserCheck,
  Send,
  Loader
} from 'lucide-react';

interface AtendimentoProps {
  user: User;
}

interface Chamado {
  id: number;
  usuarioSolicitanteId: number;
  usuarioSolicitante?: { nome: string; email: string };
  tecnicoResponsavelId?: number;
  tecnicoResponsavel?: { nome: string };
  categoria: string;
  assunto: string;
  descricao: string;
  status: string;
  prioridade: string;
  dataAbertura: string;
  dataFechamento?: string;
  historicos?: Historico[];
}

interface Historico {
  id: number;
  chamadoId: number;
  mensagem: string;
  dataCad: string;
  usuarioId: number;
  usuario?: { nome: string; tipoUsuario: string };
  nomeArquivo?: string;
  extensao?: string;
}

interface Espaco {
  id: number;
  nome: string;
  localizacao: string;
  capacidade: number;
}

interface Equipamento {
  id: number;
  nome: string;
  codigoPatrimonio: string;
  disponivel: boolean;
}

interface Agendamento {
  id: number;
  usuarioId: number;
  usuario?: { nome: string };
  espacoId?: number;
  espaco?: Espaco;
  equipamentoId?: number;
  equipamento?: Equipamento;
  dataHoraInicio: string;
  dataHoraFim: string;
  status: string;
  motivo: string;
}

export const Atendimento: React.FC<AtendimentoProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'my' | 'new' | 'queue' | 'approvals'>('my');
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  
  // Catalogs
  const [espacos, setEspacos] = useState<Espaco[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);

  // Selected details
  const [selectedChamado, setSelectedChamado] = useState<Chamado | null>(null);
  const [newMessage, setNewMessage] = useState('');
  
  // Forms
  const [formType, setFormType] = useState<'chamado' | 'reserva'>('chamado');
  const [cat, setCat] = useState('TI'); // TI or Manutencao
  const [assunto, setAssunto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState('Media');
  
  const [espacoId, setEspacoId] = useState<string>('');
  const [equipamentoId, setEquipamentoId] = useState<string>('');
  const [dataInicio, setDataInicio] = useState('');
  const [horaInicio, setHoraInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [horaFim, setHoraFim] = useState('');
  const [motivo, setMotivo] = useState('');

  // Alerts & loading
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const isStaff = user.tipoUsuario === 'Admin' || user.tipoUsuario === 'Atendente';

  useEffect(() => {
    fetchMyData();
    fetchCatalogs();
  }, []);

  const fetchMyData = async () => {
    setLoading(true);
    try {
      const tickets = await api.request<Chamado[]>('/chamados');
      setChamados(tickets);
      
      const bookings = await api.request<Agendamento[]>('/agendamentos');
      setAgendamentos(bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCatalogs = async () => {
    try {
      const rooms = await api.request<Espaco[]>('/assets/espacos');
      setEspacos(rooms);
      
      const assets = await api.request<Equipamento[]>('/assets/equipamentos');
      setEquipamentos(assets);
    } catch {
      // Se falhar (ex: banco vazio), podemos rodar seed automática
      try {
        await api.request('/assets/seed', { method: 'POST' });
        const rooms = await api.request<Espaco[]>('/assets/espacos');
        setEspacos(rooms);
        const assets = await api.request<Equipamento[]>('/assets/equipamentos');
        setEquipamentos(assets);
      } catch (err) {
        console.error("Falha ao alimentar banco", err);
      }
    }
  };

  const handleTicketDetails = async (ticketId: number) => {
    try {
      const ticket = await api.request<Chamado>(`/chamados/${ticketId}`);
      setSelectedChamado(ticket);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChamado) return;

    try {
      const comment = await api.request<Historico>(`/chamados/${selectedChamado.id}/historico`, {
        method: 'POST',
        body: JSON.stringify({ mensagem: newMessage }),
      });
      
      setSelectedChamado(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: user.tipoUsuario === 'Atendente' || user.tipoUsuario === 'Admin' ? 'Respondido(Técnico)' : 'Respondido(Solicitante)',
          historicos: [...(prev.historicos || []), comment]
        };
      });
      setNewMessage('');
      fetchMyData(); // atualiza a lista em segundo plano
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateChamado = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!assunto || !descricao) {
      setFormError('Por favor, informe o assunto e a descrição.');
      return;
    }

    setLoading(true);
    try {
      await api.request('/chamados', {
        method: 'POST',
        body: JSON.stringify({ categoria: cat, assunto, descricao, prioridade }),
      });
      setFormSuccess('Chamado aberto com sucesso!');
      setAssunto('');
      setDescricao('');
      fetchMyData();
    } catch (err: any) {
      setFormError(err.message || 'Erro ao abrir chamado.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!espacoId && !equipamentoId) {
      setFormError('Escolha pelo menos uma Sala (Espaço) ou Equipamento.');
      return;
    }

    if (!dataInicio || !horaInicio || !dataFim || !horaFim || !motivo) {
      setFormError('Preencha todas as datas, horários e o motivo.');
      return;
    }

    const dtInicio = new Date(`${dataInicio}T${horaInicio}`);
    const dtFim = new Date(`${dataFim}T${horaFim}`);

    setLoading(true);
    try {
      await api.request('/agendamentos', {
        method: 'POST',
        body: JSON.stringify({
          espacoId: espacoId ? parseInt(espacoId) : null,
          equipamentoId: equipamentoId ? parseInt(equipamentoId) : null,
          dataHoraInicio: dtInicio.toISOString(),
          dataHoraFim: dtFim.toISOString(),
          motivo
        }),
      });
      setFormSuccess('Sua reserva foi solicitada! Aguardando aprovação.');
      setEspacoId('');
      setEquipamentoId('');
      setDataInicio('');
      setHoraInicio('');
      setDataFim('');
      setHoraFim('');
      setMotivo('');
      fetchMyData();
    } catch (err: any) {
      setFormError(err.message || 'Erro ao realizar agendamento.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: number, status: string, assignToMe: boolean = false) => {
    try {
      await api.request(`/chamados/${ticketId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, atribuirParaMim: assignToMe }),
      });
      fetchMyData();
      if (selectedChamado && selectedChamado.id === ticketId) {
        handleTicketDetails(ticketId);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: number, status: string) => {
    try {
      await api.request(`/agendamentos/${bookingId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      fetchMyData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatData = (dtStr: string) => {
    const dt = new Date(dtStr);
    return dt.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-8">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-800 space-x-6 text-sm">
        <button
          onClick={() => { setActiveTab('my'); setSelectedChamado(null); }}
          className={`pb-4 font-semibold tracking-wide border-b-2 transition-all duration-300 ${
            activeTab === 'my' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Meus Chamados & Reservas
        </button>

        <button
          onClick={() => { setActiveTab('new'); setFormError(null); setFormSuccess(null); }}
          className={`pb-4 font-semibold tracking-wide border-b-2 transition-all duration-300 ${
            activeTab === 'new' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Nova Solicitação / Reserva
        </button>

        {isStaff && (
          <button
            onClick={() => { setActiveTab('queue'); setSelectedChamado(null); }}
            className={`pb-4 font-semibold tracking-wide border-b-2 transition-all duration-300 ${
              activeTab === 'queue' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Fila de Atendimento (Suporte)
          </button>
        )}

        {isStaff && (
          <button
            onClick={() => { setActiveTab('approvals'); setSelectedChamado(null); }}
            className={`pb-4 font-semibold tracking-wide border-b-2 transition-all duration-300 ${
              activeTab === 'approvals' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Aprovações de Reservas
          </button>
        )}
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ======================= TABS CONTENT: MY TICKETS ======================= */}
        {activeTab === 'my' && (
          <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* List Side */}
            <div className={`space-y-6 ${selectedChamado ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
              
              {/* Tickets Section */}
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-lg font-bold text-white mb-4">Meus Chamados (Help Desk)</h3>
                
                {loading && <div className="text-center py-6"><Loader className="animate-spin inline-block text-blue-500" /></div>}
                
                {!loading && chamados.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">Nenhum chamado aberto.</p>
                )}

                {chamados.map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => handleTicketDetails(ticket.id)}
                    className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex justify-between items-center ${
                      selectedChamado?.id === ticket.id 
                        ? 'bg-blue-600/10 border-blue-500/30' 
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          ticket.categoria === 'TI' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'
                        }`}>
                          {ticket.categoria}
                        </span>
                        <span className="text-xs text-slate-500">{formatData(ticket.dataAbertura)}</span>
                      </div>
                      <h4 className="font-semibold text-white mt-1.5 text-sm">{ticket.assunto}</h4>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      ticket.status.includes('Respondido') 
                        ? 'bg-amber-500/10 text-amber-400' 
                        : ticket.status === 'Aberto' 
                          ? 'bg-blue-500/10 text-blue-400' 
                          : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bookings Section */}
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-lg font-bold text-white mb-4">Meus Agendamentos</h3>
                
                {agendamentos.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">Nenhuma reserva solicitada.</p>
                )}

                {agendamentos.map(booking => (
                  <div key={booking.id} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-white text-sm">
                        {booking.espaco?.nome || booking.equipamento?.nome}
                      </h4>
                      <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                        <Clock size={12} />
                        <span>{formatData(booking.dataHoraInicio)} - {formatData(booking.dataHoraFim)}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Motivo: {booking.motivo}</p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        booking.status === 'Aprovado' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : booking.status === 'Pendente' 
                            ? 'bg-amber-500/10 text-amber-400' 
                            : 'bg-red-500/10 text-red-400'
                      }`}>
                        {booking.status}
                      </span>
                      {booking.status === 'Pendente' && (
                        <button 
                          onClick={() => handleUpdateBookingStatus(booking.id, 'Cancelado')}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat/Timeline Side */}
            {selectedChamado && (
              <div className="lg:col-span-7 glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between h-[600px]">
                {/* Chat Header */}
                <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-white text-base">{selectedChamado.assunto}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Aberto em: {formatData(selectedChamado.dataAbertura)} 
                      {selectedChamado.tecnicoResponsavel && ` | Técnico: ${selectedChamado.tecnicoResponsavel.nome}`}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {selectedChamado.status !== 'Concluido' && (
                      <button 
                        onClick={() => handleUpdateTicketStatus(selectedChamado.id, 'Concluido')}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1"
                      >
                        <Check size={14} />
                        <span>Concluir</span>
                      </button>
                    )}
                    <button 
                      onClick={() => setSelectedChamado(null)} 
                      className="text-slate-500 hover:text-slate-300"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Timeline Messages */}
                <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
                  {/* Initial Description */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl">
                    <p className="text-xs text-slate-400 font-semibold">{selectedChamado.usuarioSolicitante?.nome}</p>
                    <p className="text-sm text-slate-200 mt-1">{selectedChamado.descricao}</p>
                  </div>

                  {selectedChamado.historicos?.map(hist => {
                    const isMe = hist.usuarioId === user.id;
                    return (
                      <div key={hist.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
                          isMe 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-slate-800/80 text-slate-200 rounded-bl-none border border-slate-700/30'
                        }`}>
                          <p className="text-[10px] text-slate-400 font-semibold mb-1">
                            {hist.usuario?.nome} • {new Date(hist.dataCad).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p>{hist.mensagem}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Chat Input */}
                {selectedChamado.status !== 'Concluido' ? (
                  <form onSubmit={handleSendMessage} className="flex space-x-3 border-t border-slate-800 pt-4">
                    <input
                      type="text"
                      placeholder="Escreva uma resposta para o chamado..."
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-2xl transition-all duration-300 flex items-center justify-center"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-2xl text-center text-xs text-slate-500 font-semibold uppercase">
                    Este chamado foi finalizado.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ======================= TABS CONTENT: NEW BOOKING / TICKET ======================= */}
        {activeTab === 'new' && (
          <div className="lg:col-span-12 max-w-3xl mx-auto w-full glass-card p-8 rounded-3xl border border-white/5">
            {/* Form Selector */}
            <div className="flex border-b border-slate-800 pb-4 mb-6 space-x-4">
              <button 
                onClick={() => { setFormType('chamado'); setFormError(null); setFormSuccess(null); }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  formType === 'chamado' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                Abrir Chamado Técnico
              </button>
              <button 
                onClick={() => { setFormType('reserva'); setFormError(null); setFormSuccess(null); }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  formType === 'reserva' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                Reservar Sala / Equipamento
              </button>
            </div>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm flex items-center space-x-2 mb-6">
                <AlertTriangle size={18} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl text-sm flex items-center space-x-2 mb-6">
                <CheckCircle size={18} className="shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            {/* FORM 1: CHAMADO TÉCNICO */}
            {formType === 'chamado' && (
              <form onSubmit={handleCreateChamado} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Categoria</label>
                    <select 
                      value={cat} 
                      onChange={e => setCat(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="TI">Solicitação de TI</option>
                      <option value="Manutencao">Solicitação de Manutenção Predial</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Urgência / Prioridade</label>
                    <select 
                      value={prioridade} 
                      onChange={e => setPrioridade(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="Baixa">Baixa</option>
                      <option value="Media">Média</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Assunto / Título</label>
                  <input
                    type="text"
                    placeholder="Resuma o problema (ex: Ar-condicionado barulhento ou Sem internet na sala B3)"
                    value={assunto}
                    onChange={e => setAssunto(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Descrição Detalhada</label>
                  <textarea
                    rows={5}
                    placeholder="Descreva detalhadamente o problema ou solicitação técnica..."
                    value={descricao}
                    onChange={e => setDescricao(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-2xl font-bold text-sm transition-all duration-300"
                >
                  {loading ? 'Abrindo Chamado...' : 'Enviar Solicitação'}
                </button>
              </form>
            )}

            {/* FORM 2: RESERVA DE SALAS E EQUIPAMENTOS */}
            {formType === 'reserva' && (
              <form onSubmit={handleCreateReserva} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Sala / Espaço</label>
                    <select 
                      value={espacoId} 
                      onChange={e => setEspacoId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">- Nenhuma Sala -</option>
                      {espacos.map(room => (
                        <option key={room.id} value={room.id}>{room.nome} ({room.localizacao})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Equipamento Multimídia</label>
                    <select 
                      value={equipamentoId} 
                      onChange={e => setEquipamentoId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">- Nenhum Equipamento -</option>
                      {equipamentos.map(asset => (
                        <option key={asset.id} value={asset.id}>{asset.nome} - {asset.codigoPatrimonio}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Data/Hora de Início */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Data Início</label>
                      <input 
                        type="date" 
                        value={dataInicio} 
                        onChange={e => setDataInicio(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Hora Início</label>
                      <input 
                        type="time" 
                        value={horaInicio} 
                        onChange={e => setHoraInicio(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Data/Hora de Fim */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Data Término</label>
                      <input 
                        type="date" 
                        value={dataFim} 
                        onChange={e => setDataFim(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Hora Término</label>
                      <input 
                        type="time" 
                        value={horaFim} 
                        onChange={e => setHoraFim(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Motivo / Finalidade (Matéria/Curso)</label>
                  <input
                    type="text"
                    placeholder="Ex: Aula prática de Redes com 3º período de SI"
                    value={motivo}
                    onChange={e => setMotivo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-2xl font-bold text-sm transition-all duration-300"
                >
                  {loading ? 'Validando reserva...' : 'Agendar Recurso'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ======================= TABS CONTENT: SUPPORT QUEUE ======================= */}
        {activeTab === 'queue' && isStaff && (
          <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* List side */}
            <div className={`space-y-6 ${selectedChamado ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-lg font-bold text-white mb-4">Fila Geral de Chamados</h3>
                
                {chamados.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">Nenhum chamado aberto na fila.</p>
                )}

                {chamados.map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => handleTicketDetails(ticket.id)}
                    className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex justify-between items-center ${
                      selectedChamado?.id === ticket.id 
                        ? 'bg-blue-600/10 border-blue-500/30' 
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          ticket.categoria === 'TI' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'
                        }`}>
                          {ticket.categoria}
                        </span>
                        <span className="text-xs text-slate-500">Solicitante: {ticket.usuarioSolicitante?.nome}</span>
                      </div>
                      <h4 className="font-semibold text-white mt-1.5 text-sm">{ticket.assunto}</h4>
                      <p className="text-xs text-slate-400 mt-1">Data: {formatData(ticket.dataAbertura)}</p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        ticket.prioridade === 'Alta' 
                          ? 'bg-red-500/15 text-red-400' 
                          : ticket.prioridade === 'Media' 
                            ? 'bg-amber-500/15 text-amber-400' 
                            : 'bg-slate-500/15 text-slate-400'
                      }`}>
                        {ticket.prioridade}
                      </span>
                      <span className="text-xs text-slate-400">{ticket.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Response/Atribution side */}
            {selectedChamado && (
              <div className="lg:col-span-7 glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between h-[600px]">
                {/* Actions & details header */}
                <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-white text-base">{selectedChamado.assunto}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Solicitante: {selectedChamado.usuarioSolicitante?.nome} ({selectedChamado.usuarioSolicitante?.email})
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {selectedChamado.tecnicoResponsavelId !== user.id && selectedChamado.status !== 'Concluido' && (
                      <button 
                        onClick={() => handleUpdateTicketStatus(selectedChamado.id, 'Em Atendimento', true)}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1"
                      >
                        <UserCheck size={14} />
                        <span>Assumir Chamado</span>
                      </button>
                    )}
                    {selectedChamado.status !== 'Concluido' && (
                      <button 
                        onClick={() => handleUpdateTicketStatus(selectedChamado.id, 'Concluido')}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1"
                      >
                        <Check size={14} />
                        <span>Concluir</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Timeline Messages */}
                <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl">
                    <p className="text-xs text-slate-400 font-semibold">{selectedChamado.usuarioSolicitante?.nome}</p>
                    <p className="text-sm text-slate-200 mt-1">{selectedChamado.descricao}</p>
                  </div>

                  {selectedChamado.historicos?.map(hist => {
                    const isMe = hist.usuarioId === user.id;
                    return (
                      <div key={hist.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
                          isMe 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-slate-800/80 text-slate-200 rounded-bl-none border border-slate-700/30'
                        }`}>
                          <p className="text-[10px] text-slate-400 font-semibold mb-1">
                            {hist.usuario?.nome} ({hist.usuario?.tipoUsuario})
                          </p>
                          <p>{hist.mensagem}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Response Send Form */}
                {selectedChamado.status !== 'Concluido' ? (
                  <form onSubmit={handleSendMessage} className="flex space-x-3 border-t border-slate-800 pt-4">
                    <input
                      type="text"
                      placeholder="Responda ao solicitante..."
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-2xl transition-all duration-300">
                      <Send size={18} />
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                    Chamado fechado.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ======================= TABS CONTENT: RESERVATION APPROVALS ======================= */}
        {activeTab === 'approvals' && isStaff && (
          <div className="lg:col-span-12 glass-card p-6 rounded-3xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">Solicitações de Reserva Pendentes</h3>
            
            {loading && <div className="text-center py-6"><Loader className="animate-spin inline-block text-blue-500" /></div>}
            
            {!loading && agendamentos.filter(a => a.status === 'Pendente').length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">Nenhuma reserva pendente de aprovação.</p>
            )}

            <div className="space-y-4">
              {agendamentos.filter(a => a.status === 'Pendente').map(booking => (
                <div key={booking.id} className="p-5 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <h4 className="font-bold text-white text-base">
                      {booking.espaco?.nome || booking.equipamento?.nome}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">Solicitado por: <span className="text-white font-medium">{booking.usuario?.nome}</span></p>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mt-2">
                      <Clock size={12} />
                      <span>{formatData(booking.dataHoraInicio)} - {formatData(booking.dataHoraFim)}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 bg-slate-800/50 px-3 py-1.5 rounded-lg w-fit">
                      Motivo: {booking.motivo}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 self-end md:self-auto">
                    <button
                      onClick={() => handleUpdateBookingStatus(booking.id, 'Rejeitado')}
                      className="bg-red-650 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/10 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all duration-300"
                    >
                      <X size={14} />
                      <span>Rejeitar</span>
                    </button>
                    <button
                      onClick={() => handleUpdateBookingStatus(booking.id, 'Aprovado')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all duration-300"
                    >
                      <Check size={14} />
                      <span>Aprovar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
