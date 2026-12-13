using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
using SecurHR.Data;

namespace SecuHR.API
{
     /// <summary>
     /// Crée le tout premier compte super_admin sur une base vide.
     ///
     /// Sans ça, un déploiement neuf n'a aucun compte : on ne peut pas se
     /// connecter, et l'inscription exige une invitation... qu'un administrateur
     /// connecté doit émettre. Les comptes suivants passent tous par l'invitation
     /// normale.
     /// </summary>
     public static class PremierCompte
     {
          public static async Task CreerSiBaseVideAsync(
              IServiceProvider services, IConfiguration configuration, ILogger logger)
          {
               var username = configuration["Bootstrap:AdminUsername"];
               var password = configuration["Bootstrap:AdminPassword"];

               if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
               {
                    // Rien de déclaré : cas normal une fois le premier compte créé.
                    return;
               }

               if (username.Length > 8)
               {
                    throw new InvalidOperationException(
                        $"Bootstrap:AdminUsername fait {username.Length} caractères ; " +
                        "la colonne en accepte 8 au maximum.");
               }

               using var scope = services.CreateScope();
               var context = scope.ServiceProvider.GetRequiredService<SecurHRDbContext>();

               // Un seul garde-fou, mais le bon : dès qu'un compte existe, on ne
               // touche à rien. Le réglage peut donc rester en place sans écraser
               // quoi que ce soit, ni redonner la main à un mot de passe oublié
               // dans un fichier de configuration.
               if (await context.UserDbs.AnyAsync())
               {
                    return;
               }

               var invitation = new UserInvitation
               {
                    FirstName = configuration["Bootstrap:AdminFirstName"] ?? "Super",
                    LastName = configuration["Bootstrap:AdminLastName"] ?? "Admin",
                    Fonction = "Administrateur",
                    Email = configuration["Bootstrap:AdminEmail"] ?? "admin@securehr.local",
                    UserRole = AccessRoles.SuperAdmin,
                    UserStatus = "actif",
                    BranchId = null
               };

               context.UserInvitations.Add(invitation);
               await context.SaveChangesAsync();

               context.UserDbs.Add(new UserDb
               {
                    Username = username,
                    Passcode = HacherCommeAuthenticationService(password),
                    CodeInvint = invitation.CodeInvint
               });
               await context.SaveChangesAsync();

               logger.LogWarning(
                   "Premier compte super_admin créé : {Username}. Changez son mot de passe, " +
                   "puis retirez Bootstrap:AdminPassword de la configuration.", username);
          }

          // Doit rester identique à AuthenticationService.HashPassword, sinon le
          // compte créé ici ne pourrait pas se connecter.
          private static string HacherCommeAuthenticationService(string password)
          {
               using var sha256 = SHA256.Create();
               return Convert.ToBase64String(sha256.ComputeHash(Encoding.UTF8.GetBytes(password)));
          }
     }
}
