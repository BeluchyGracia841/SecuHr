using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
//using SecuHR.Core.DTOs.Requests;
//using SecuHR.Core.DTOs.Responses;
//using SecuHR.Core.Interfaces.Services;
using SecuHR.Core.Models;
using SecuHR.Data;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
using SecurHR.Data;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace SecuHR.Services.Implementations
{
     public class AuthenticationService : IAuthenticationService
     {
          private readonly SecurHRDbContext _context;
          private readonly IConfiguration _configuration;
          private readonly IEmailService _emailService;

          public AuthenticationService(
              SecurHRDbContext context,
              IConfiguration configuration,
              IEmailService emailService)
          {
               _context = context;
               _configuration = configuration;
               _emailService = emailService;
          }

          public async Task<UserResponseDto> LoginAsync(LoginDto loginDto)
          {
               // Vérifier si l'utilisateur existe
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.Username == loginDto.Username);

               if (user == null)
                    throw new UnauthorizedAccessException("Nom d'utilisateur ou mot de passe incorrect.");

               // Vérifier si l'utilisateur est actif
               if (user.UserInvitation.UserStatus != "actif")
                    throw new UnauthorizedAccessException("Votre compte est inactif. Veuillez contacter l'administrateur.");

               // Vérifier le mot de passe (haché)
               if (!PasswordHash.Verifier(loginDto.Password, user.Passcode, out var aRehacher))
                    throw new UnauthorizedAccessException("Nom d'utilisateur ou mot de passe incorrect.");

               // La connexion est le seul moment où le mot de passe en clair est
               // disponible : c'est donc là qu'une empreinte périmée est
               // remplacée, sans rien demander à l'utilisateur.
               if (aRehacher)
                    user.Passcode = PasswordHash.Creer(loginDto.Password);

               // Mettre à jour la dernière connexion
               user.UpdatedAt = DateTime.UtcNow;
               await _context.SaveChangesAsync();

               return new UserResponseDto
               {
                    Username = user.Username,
                    FirstName = user.UserInvitation.FirstName,
                    LastName = user.UserInvitation.LastName,
                    Fonction = user.UserInvitation.Fonction,
                    Email = user.UserInvitation.Email,
                    UserRole = user.UserInvitation.UserRole,
                    UserStatus = user.UserInvitation.UserStatus,
                    BranchId = user.UserInvitation.BranchId
               };
          }

          public async Task<bool> ValidateCredentialsAsync(string username, string password)
          {
               try
               {
                    var user = await _context.UserDbs
                        .Include(u => u.UserInvitation)
                        .FirstOrDefaultAsync(u => u.Username == username);

                    if (user == null)
                         return false;

                    if (user.UserInvitation.UserStatus != "actif")
                         return false;

                    if (!PasswordHash.Verifier(password, user.Passcode, out var aRehacher))
                         return false;

                    if (aRehacher)
                    {
                         user.Passcode = PasswordHash.Creer(password);
                         await _context.SaveChangesAsync();
                    }

                    return true;
               }
               catch
               {
                    return false;
               }
          }

          public async Task<string> GenerateResetCodeAsync(string email)
          {
               var user = await _context.UserInvitations
                   .FirstOrDefaultAsync(u => u.Email == email);

               if (user == null)
                    throw new KeyNotFoundException("Aucun utilisateur trouvé avec cet email.");

               // Générer un code de 6 chiffres
               var resetCode = new Random().Next(100000, 999999).ToString();

               // Stocker le code avec expiration (5 minutes)
               var resetToken = new PasswordResetToken  // ← Utilise le modèle de SecuHR.Core.Models
               {
                    Email = email,
                    Code = resetCode,
                    Expiration = DateTime.UtcNow.AddMinutes(5),
                    IsUsed = false
               };

               // Supprimer les anciens tokens
               var oldTokens = _context.PasswordResetTokens
                   .Where(t => t.Email == email && !t.IsUsed);
               _context.PasswordResetTokens.RemoveRange(oldTokens);

               await _context.PasswordResetTokens.AddAsync(resetToken);
               await _context.SaveChangesAsync();

               // Envoyer l'email
               await _emailService.SendPasswordResetEmailAsync(email, resetCode);

               return resetCode;
          }

          public async Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto)
          {
               // Vérifier le code
               var token = await _context.PasswordResetTokens
                   .FirstOrDefaultAsync(t => t.Email == resetPasswordDto.Username &&
                                            t.Code == resetPasswordDto.ResetCode &&
                                            !t.IsUsed &&
                                            t.Expiration > DateTime.UtcNow);

               if (token == null)
                    throw new InvalidOperationException("Code de réinitialisation invalide ou expiré.");

               // Trouver l'utilisateur
               var user = await _context.UserDbs
                   .FirstOrDefaultAsync(u => u.Username == resetPasswordDto.Username);

               if (user == null)
                    throw new KeyNotFoundException("Utilisateur non trouvé.");

               // Mettre à jour le mot de passe
               user.Passcode = PasswordHash.Creer(resetPasswordDto.NewPassword);
               user.UpdatedAt = DateTime.UtcNow;

               // Marquer le token comme utilisé
               token.IsUsed = true;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> SendInvitationAsync(CreateUserInvitationDto invitationDto)
          {
               // Vérifier si l'email existe déjà
               var existing = await _context.UserInvitations
                   .AnyAsync(u => u.Email == invitationDto.Email);

               if (existing)
                    throw new InvalidOperationException("Cet email est déjà utilisé.");

               // Créer l'invitation
               var invitation = new UserInvitation
               {
                    FirstName = invitationDto.FirstName,
                    LastName = invitationDto.LastName,
                    Fonction = invitationDto.Fonction,
                    Email = invitationDto.Email,
                    UserRole = invitationDto.UserRole,
                    UserStatus = "actif",
                    BranchId = invitationDto.BranchId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.UserInvitations.AddAsync(invitation);
               await _context.SaveChangesAsync();

               // Générer un lien d'invitation
               var inviteLink = $"{_configuration["AppUrl"]}/register?code={invitation.CodeInvint}";

               // Envoyer l'email - l'invitation est déjà enregistrée en base à ce stade,
               // une panne du serveur SMTP (ex: pas de config SMTP en environnement de dev)
               // ne doit pas faire échouer la création de l'invitation elle-même.
               try
               {
                    await _emailService.SendInvitationEmailAsync(invitation.Email, invitation.FirstName, inviteLink);
               }
               catch (Exception ex)
               {
                    Console.WriteLine($"[SendInvitationAsync] Échec de l'envoi de l'email d'invitation à {invitation.Email}: {ex.Message}");
               }

               return true;
          }

          public async Task<bool> CompleteRegistrationAsync(CreateUserDto userDto)
          {
               // Vérifier l'invitation
               var invitation = await _context.UserInvitations
                   .FirstOrDefaultAsync(u => u.CodeInvint == userDto.CodeInvint);

               if (invitation == null)
                    throw new KeyNotFoundException("Code d'invitation invalide.");

               // Vérifier si l'utilisateur existe déjà
               var existingUser = await _context.UserDbs
                   .FirstOrDefaultAsync(u => u.Username == userDto.Username);

               if (existingUser != null)
                    throw new InvalidOperationException("Ce nom d'utilisateur est déjà pris.");

               // Créer l'utilisateur
               var user = new UserDb
               {
                    Username = userDto.Username,
                    Passcode = PasswordHash.Creer(userDto.Passcode),
                    CodeInvint = userDto.CodeInvint,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
               };

               await _context.UserDbs.AddAsync(user);
               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> LogoutAsync(string username)
          {
               // La logique de déconnexion est généralement gérée côté client (suppression du token)
               return await Task.FromResult(true);
          }

          public async Task<bool> IsTokenValidAsync(string token)
          {
               try
               {
                    var tokenHandler = new JwtSecurityTokenHandler();
                    var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Secret"]);
                    tokenHandler.ValidateToken(token, new TokenValidationParameters
                    {
                         ValidateIssuerSigningKey = true,
                         IssuerSigningKey = new SymmetricSecurityKey(key),
                         ValidateIssuer = false,
                         ValidateAudience = false,
                         ClockSkew = TimeSpan.Zero
                    }, out _);

                    return true;
               }
               catch
               {
                    return false;
               }
          }

          public async Task<string> GenerateJwtTokenAsync(UserResponseDto user)
          {
               var tokenHandler = new JwtSecurityTokenHandler();
               var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Secret"]);
               var tokenDescriptor = new SecurityTokenDescriptor
               {
                    Subject = new ClaimsIdentity(new Claim[]
                   {
                    new Claim(ClaimTypes.Name, user.Username),
                    new Claim(ClaimTypes.Email, user.Email),
                    new Claim(ClaimTypes.Role, user.UserRole),
                    new Claim("UserId", user.Username)
                   }),
                    Expires = DateTime.UtcNow.AddDays(7),
                    SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
               };
               var token = tokenHandler.CreateToken(tokenDescriptor);
               return tokenHandler.WriteToken(token);
          }

          // ============================================
          // MÉTHODES UTILITAIRES PRIVÉES
          // ============================================
     }

     
}