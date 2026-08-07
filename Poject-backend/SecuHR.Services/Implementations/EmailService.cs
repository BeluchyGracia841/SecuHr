using SecuHR.Core.Interfaces.Services;
using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace SecuHR.Services.Implementations
{
     public class EmailService : IEmailService
     {
          private readonly string _smtpServer;
          private readonly int _smtpPort;
          private readonly string _smtpUsername;
          private readonly string _smtpPassword;
          private readonly string _fromEmail;
          private readonly string _fromName;

          public EmailService()
          {
               // Valeurs par défaut - À configurer via appsettings.json
               _smtpServer = "smtp.gmail.com";
               _smtpPort = 587;
               _smtpUsername = "securh.noreply@gmail.com";
               _smtpPassword = "your-app-password";
               _fromEmail = "securh.noreply@gmail.com";
               _fromName = "SecuHR";
          }

          // ✅ Méthode publique SendEmailAsync
          public async Task SendEmailAsync(string toEmail, string subject, string body)
          {
               try
               {
                    using var client = new SmtpClient(_smtpServer, _smtpPort)
                    {
                         Credentials = new NetworkCredential(_smtpUsername, _smtpPassword),
                         EnableSsl = true,
                         UseDefaultCredentials = false
                    };

                    var mailMessage = new MailMessage
                    {
                         From = new MailAddress(_fromEmail, _fromName),
                         Subject = subject,
                         Body = body,
                         IsBodyHtml = true
                    };

                    mailMessage.To.Add(toEmail);

                    await client.SendMailAsync(mailMessage);
               }
               catch (Exception ex)
               {
                    // Log l'erreur mais ne lève pas d'exception pour ne pas bloquer
                    Console.WriteLine($"Erreur d'envoi d'email : {ex.Message}");
                    throw;
               }
          }

          public async Task SendPasswordResetEmailAsync(string email, string code)
          {
               var subject = "Réinitialisation de votre mot de passe - SecuHR";
               var body = $@"
                <h2>Réinitialisation de votre mot de passe</h2>
                <p>Bonjour,</p>
                <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
                <p>Votre code de réinitialisation est : <strong>{code}</strong></p>
                <p>Ce code est valable pendant 5 minutes.</p>
                <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
                <br>
                <p>Cordialement,</p>
                <p>L'équipe SecuHR</p>
            ";

               await SendEmailAsync(email, subject, body);
          }

          public async Task SendInvitationEmailAsync(string email, string firstName, string inviteLink)
          {
               var subject = "Invitation à rejoindre SecuHR";
               var body = $@"
                <h2>Bienvenue chez SecuHR !</h2>
                <p>Bonjour {firstName},</p>
                <p>Vous avez été invité à rejoindre la plateforme SecuHR.</p>
                <p>Pour créer votre compte, veuillez cliquer sur le lien ci-dessous :</p>
                <p><a href='{inviteLink}'>Créer mon compte</a></p>
                <p>Ce lien est valable pendant 7 jours.</p>
                <br>
                <p>Cordialement,</p>
                <p>L'équipe SecuHR</p>
            ";

               await SendEmailAsync(email, subject, body);
          }

          public async Task SendWelcomeEmailAsync(string email, string firstName)
          {
               var subject = "Bienvenue sur SecuHR !";
               var body = $@"
                <h2>Bienvenue sur SecuHR !</h2>
                <p>Bonjour {firstName},</p>
                <p>Nous sommes ravis de vous accueillir sur la plateforme SecuHR.</p>
                <p>Vous pouvez dès maintenant vous connecter et découvrir toutes les fonctionnalités.</p>
                <br>
                <p>Cordialement,</p>
                <p>L'équipe SecuHR</p>
            ";

               await SendEmailAsync(email, subject, body);
          }
     }
}