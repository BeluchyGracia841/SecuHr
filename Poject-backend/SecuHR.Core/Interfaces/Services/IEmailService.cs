using System.Threading.Tasks;

namespace SecuHR.Core.Interfaces.Services
{
     public interface IEmailService
     {
          Task SendEmailAsync(string toEmail, string subject, string body);
          Task SendPasswordResetEmailAsync(string email, string code);
          Task SendInvitationEmailAsync(string email, string firstName, string inviteLink, string? message = null);
          Task SendWelcomeEmailAsync(string email, string firstName);
     }
}