using SecuHR.Core.Interfaces.Services;
using Microsoft.Extensions.Configuration;
using System;
using System.Net;
using System.Net.Mail;
using System.Threading;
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

          public EmailService(IConfiguration configuration)
          {
               // Réglages lus dans la configuration (Smtp__Host, Smtp__Username...).
               // Aucun identifiant n'est écrit dans le code.
               _smtpServer = configuration["Smtp:Host"] ?? "";
               _smtpPort = int.TryParse(configuration["Smtp:Port"], out var port) ? port : 587;
               _smtpUsername = configuration["Smtp:Username"] ?? "";
               _smtpPassword = configuration["Smtp:Password"] ?? "";
               _fromEmail = configuration["Smtp:FromEmail"] ?? _smtpUsername;
               _fromName = configuration["Smtp:FromName"] ?? "SecuHR";
          }

          // ✅ Méthode publique SendEmailAsync
          public async Task SendEmailAsync(string toEmail, string subject, string body)
          {
               if (string.IsNullOrWhiteSpace(_smtpServer) || string.IsNullOrWhiteSpace(_fromEmail))
                    throw new InvalidOperationException(
                        "L'envoi d'emails n'est pas configuré (Smtp:Host, Smtp:Username, Smtp:Password).");

               try
               {
                    using var client = new SmtpClient(_smtpServer, _smtpPort)
                    {
                         EnableSsl = true,
                         UseDefaultCredentials = false,
                         Credentials = new NetworkCredential(_smtpUsername, _smtpPassword),
                         Timeout = 15000
                    };

                    var mailMessage = new MailMessage
                    {
                         From = new MailAddress(_fromEmail, _fromName),
                         Subject = subject,
                         Body = body,
                         IsBodyHtml = true
                    };

                    mailMessage.To.Add(toEmail);

                    using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(15));
                    await client.SendMailAsync(mailMessage, limit.Token);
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
               var subject = "Votre code d'accès - SecuHR";
               var body = $@"
                <h2>Votre code d'accès</h2>
                <p>Bonjour,</p>
                <p>Vous avez demandé un code pour accéder à votre compte.</p>
                <p>Votre code à usage unique est : <strong>{code}</strong></p>
                <p>Ce code est valable pendant 5 minutes.</p>
                <p>Si vous n'avez pas demandé ce code, veuillez ignorer cet email.</p>
                <br>
                <p>Cordialement,</p>
                <p>L'équipe SecuHR</p>
            ";

               await SendEmailAsync(email, subject, body);
          }

          public async Task SendInvitationEmailAsync(string email, string firstName, string inviteLink, string? message = null)
          {
               var subject = "Invitation à rejoindre SecuHR";
               var body = $@"
                <h2>Bienvenue chez SecuHR !</h2>
                <p>Bonjour {WebUtility.HtmlEncode(firstName)},</p>
                {(string.IsNullOrWhiteSpace(message) ? "" : $"<p>{WebUtility.HtmlEncode(message)}</p>")}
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