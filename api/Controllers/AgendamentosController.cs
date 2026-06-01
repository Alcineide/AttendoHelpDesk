using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AgendamentosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AgendamentosController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            return claim != null ? int.Parse(claim.Value) : 0;
        }

        private string GetUserRole()
        {
            var claim = User.FindFirst(ClaimTypes.Role);
            return claim?.Value ?? "Aluno";
        }

        [HttpGet]
        public async Task<IActionResult> Listar([FromQuery] int? espacoId, [FromQuery] int? equipamentoId, [FromQuery] DateTime? data)
        {
            var query = _context.Agendamentos
                .Include(a => a.Usuario)
                .Include(a => a.Espaco)
                .Include(a => a.Equipamento)
                .AsQueryable();

            if (espacoId.HasValue)
            {
                query = query.Where(a => a.EspacoId == espacoId.Value);
            }

            if (equipamentoId.HasValue)
            {
                query = query.Where(a => a.EquipamentoId == equipamentoId.Value);
            }

            if (data.HasValue)
            {
                var dataInicio = data.Value.Date;
                var dataFim = dataInicio.AddDays(1);
                query = query.Where(a => a.DataHoraInicio >= dataInicio && a.DataHoraInicio < dataFim);
            }

            var agendamentos = await query
                .OrderBy(a => a.DataHoraInicio)
                .ToListAsync();

            return Ok(agendamentos);
        }

        [HttpPost]
        public async Task<IActionResult> Reservar([FromBody] CriarAgendamentoDto dto)
        {
            int userId = GetUserId();

            if (!dto.EspacoId.HasValue && !dto.EquipamentoId.HasValue)
            {
                return BadRequest("É necessário especificar uma sala (Espaço) ou um Equipamento para reservar.");
            }

            if (dto.DataHoraInicio >= dto.DataHoraFim)
            {
                return BadRequest("A data/hora de término deve ser posterior à data/hora de início.");
            }

            if (dto.DataHoraInicio < DateTime.UtcNow)
            {
                return BadRequest("Não é possível realizar agendamentos em datas retroativas.");
            }

            // --- ⚠️ VALIDAÇÃO DE CONFLITO (COLISÃO DE HORÁRIOS) ⚠️ ---

            // 1. Validar se a sala já está reservada no período
            if (dto.EspacoId.HasValue)
            {
                var conflitoSala = await _context.Agendamentos
                    .Where(a => a.EspacoId == dto.EspacoId.Value && 
                                a.Status != "Cancelado" &&
                                a.DataHoraInicio < dto.DataHoraFim && 
                                a.DataHoraFim > dto.DataHoraInicio)
                    .Include(a => a.Espaco)
                    .FirstOrDefaultAsync();

                if (conflitoSala != null)
                {
                    return BadRequest(new { 
                        message = $"O espaço '{conflitoSala.Espaco?.Nome}' já está reservado/solicitado no período de {conflitoSala.DataHoraInicio.ToLocalTime():dd/MM HH:mm} até {conflitoSala.DataHoraFim.ToLocalTime():dd/MM HH:mm}."
                    });
                }
            }

            // 2. Validar se o equipamento já está reservado no período
            if (dto.EquipamentoId.HasValue)
            {
                var conflitoEquipamento = await _context.Agendamentos
                    .Where(a => a.EquipamentoId == dto.EquipamentoId.Value && 
                                a.Status != "Cancelado" &&
                                a.DataHoraInicio < dto.DataHoraFim && 
                                a.DataHoraFim > dto.DataHoraInicio)
                    .Include(a => a.Equipamento)
                    .FirstOrDefaultAsync();

                if (conflitoEquipamento != null)
                {
                    return BadRequest(new {
                        message = $"O equipamento '{conflitoEquipamento.Equipamento?.Nome}' já está reservado/solicitado no período de {conflitoEquipamento.DataHoraInicio.ToLocalTime():dd/MM HH:mm} até {conflitoEquipamento.DataHoraFim.ToLocalTime():dd/MM HH:mm}."
                    });
                }
            }

            var agendamento = new Agendamento
            {
                UsuarioId = userId,
                EspacoId = dto.EspacoId,
                EquipamentoId = dto.EquipamentoId,
                DataHoraInicio = dto.DataHoraInicio,
                DataHoraFim = dto.DataHoraFim,
                Motivo = dto.Motivo,
                Status = "Pendente" // Necessita de aprovação
            };

            // Regra de autogestão: se for Admin ou Atendente, já aprova direto
            string userRole = GetUserRole();
            if (userRole == "Admin" || userRole == "Atendente")
            {
                agendamento.Status = "Aprovado";
            }

            _context.Agendamentos.Add(agendamento);
            await _context.SaveChangesAsync();

            return Ok(agendamento);
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> AtualizarStatus(int id, [FromBody] AtualizarAgendamentoStatusDto dto)
        {
            int userId = GetUserId();
            string userRole = GetUserRole();

            var agendamento = await _context.Agendamentos
                .Include(a => a.Espaco)
                .Include(a => a.Equipamento)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (agendamento == null)
            {
                return NotFound("Agendamento não encontrado.");
            }

            // Cancelamento por parte do Solicitante
            if (dto.Status.Equals("Cancelado", StringComparison.OrdinalIgnoreCase))
            {
                if (agendamento.UsuarioId != userId && userRole != "Admin" && userRole != "Atendente")
                {
                    return Forbid("Você só pode cancelar suas próprias reservas.");
                }
                agendamento.Status = "Cancelado";
            }
            // Aprovação ou Rejeição (Apenas Admin/Gerente)
            else
            {
                if (userRole != "Admin" && userRole != "Atendente")
                {
                    return Forbid("Apenas gestores e administradores podem aprovar ou rejeitar reservas.");
                }
                agendamento.Status = dto.Status; // Aprovado, Rejeitado
            }

            _context.Entry(agendamento).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return Ok(agendamento);
        }
    }

    public class CriarAgendamentoDto
    {
        public int? EspacoId { get; set; }
        public int? EquipamentoId { get; set; }
        public DateTime DataHoraInicio { get; set; }
        public DateTime DataHoraFim { get; set; }
        public string Motivo { get; set; } = string.Empty;
    }

    public class AtualizarAgendamentoStatusDto
    {
        public string Status { get; set; } = string.Empty; // Aprovado, Rejeitado, Cancelado
    }
}
