namespace SecuHR.Services.Implementations
{
     public interface IEmailService
     {
          Task SendPasswordResetEmailAsync(string email, string code);
          Task SendInvitationEmailAsync(string email, string firstName, string inviteLink);
          Task SendWelcomeEmailAsync(string email, string firstName);
          Task SendEmailAsync(string to, string subject, string body);
     }
}