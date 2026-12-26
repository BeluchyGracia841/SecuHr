using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
//using SecuHR.Core.DTOs.Requests;
//using SecuHR.Core.DTOs.Responses;
//using SecuHR.Core.Interfaces.Services;
using SecuHR.Core.Models;
using SecuHR.Core.Interfaces.Services;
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

               return ToDto(user);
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

          /// <summary>
          /// Envoie par email un code à 6 chiffres, valable 5 minutes et une seule
          /// fois. Le code ne quitte jamais le serveur autrement, et un email
          /// inconnu ne se distingue pas d'un email connu.
          /// </summary>
          public async Task SendAccessCodeAsync(string email)
          {
               email = (email ?? "").Trim();
               var known = await _context.UserDbs
                   .AnyAsync(u => u.UserInvitation.Email == email && u.UserInvitation.UserStatus == "actif");

               if (!known)
                    return;

               var oldTokens = _context.PasswordResetTokens.Where(t => t.Email == email && !t.IsUsed);
               _context.PasswordResetTokens.RemoveRange(oldTokens);

               var code = RandomNumberGenerator.GetInt32(0, 1000000).ToString("D6");
               await _context.PasswordResetTokens.AddAsync(new PasswordResetToken
               {
                    Email = email,
                    Code = code,
                    Expiration = DateTime.UtcNow.AddMinutes(5),
                    IsUsed = false
               });
               await _context.SaveChangesAsync();

               try
               {
                    await _emailService.SendPasswordResetEmailAsync(email, code);
               }
               catch (Exception ex)
               {
                    // Même réponse que pour un email inconnu ; la cause est dans le journal.
                    Console.WriteLine($"[SendAccessCodeAsync] Code non envoyé : {ex.Message}");
               }
          }

          private async Task<PasswordResetToken> UseCodeAsync(string email, string code)
          {
               email = (email ?? "").Trim();
               var token = await _context.PasswordResetTokens
                   .Where(t => t.Email == email && !t.IsUsed && t.Expiration > DateTime.UtcNow)
                   .OrderByDescending(t => t.Id)
                   .FirstOrDefaultAsync();

               if (token == null)
                    throw new InvalidOperationException("Code invalide ou expiré.");

               if (token.Code != code)
               {
                    token.Attempts++;
                    if (token.Attempts >= 5)
                         token.IsUsed = true;
                    await _context.SaveChangesAsync();
                    throw new InvalidOperationException("Code invalide ou expiré.");
               }

               token.IsUsed = true;
               return token;
          }

          public async Task<UserResponseDto> LoginWithCodeAsync(VerifyCodeDto dto)
          {
               var token = await UseCodeAsync(dto.Email, dto.Code);
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.UserInvitation.Email == token.Email);

               if (user == null || user.UserInvitation.UserStatus != "actif")
                    throw new UnauthorizedAccessException("Votre compte est inactif. Veuillez contacter l'administrateur.");

               await _context.SaveChangesAsync();
               return ToDto(user);
          }

          public async Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto)
          {
               PasswordPolicy.Verify(resetPasswordDto.NewPassword);
               var token = await UseCodeAsync(resetPasswordDto.Email, resetPasswordDto.ResetCode);

               var user = await _context.UserDbs
                   .FirstOrDefaultAsync(u => u.UserInvitation.Email == token.Email);

               if (user == null)
                    throw new KeyNotFoundException("Utilisateur non trouvé.");

               user.Passcode = PasswordHash.Creer(resetPasswordDto.NewPassword);
               await _context.SaveChangesAsync();
               return true;
          }

          public async Task<InvitationResultDto> SendInvitationAsync(CreateUserInvitationDto invitationDto)
          {
               if (!AccessRoles.Any.Split(',').Contains(invitationDto.UserRole))
                    throw new InvalidOperationException("Rôle inconnu.");

               if (invitationDto.UserRole != AccessRoles.SuperAdmin && invitationDto.BranchId == null)
                    throw new InvalidOperationException("Choisissez la branche de cet utilisateur.");

               if (await _context.UserInvitations.AnyAsync(u => u.Email == invitationDto.Email))
                    throw new InvalidOperationException("Cet email est déjà utilisé.");

               var invitation = new UserInvitation
               {
                    FirstName = invitationDto.FirstName,
                    LastName = invitationDto.LastName,
                    Fonction = invitationDto.Fonction,
                    Email = invitationDto.Email.Trim(),
                    UserRole = invitationDto.UserRole,
                    UserStatus = invitationDto.UserStatus == "inactif" ? "inactif" : "actif",
                    BranchId = invitationDto.BranchId
               };

               await _context.UserInvitations.AddAsync(invitation);
               await _context.SaveChangesAsync();

               var appUrl = (_configuration["AppUrl"] ?? "http://localhost:5173").TrimEnd('/');
               var result = new InvitationResultDto
               {
                    InviteLink = $"{appUrl}/auth/register?code={invitation.CodeInvint}&token={InvitationToken(invitation.CodeInvint)}"
               };

               // L'invitation est déjà enregistrée : une panne d'email ne l'annule pas,
               // l'administrateur reçoit le lien et peut le transmettre lui-même.
               try
               {
                    await _emailService.SendInvitationEmailAsync(
                        invitation.Email, invitation.FirstName, result.InviteLink, invitationDto.Message);
                    result.EmailSent = true;
               }
               catch (Exception ex)
               {
                    Console.WriteLine($"[SendInvitationAsync] Email non envoyé : {ex.Message}");
               }

               return result;
          }

          /// <summary>Signature du numéro d'invitation, qui est séquentiel donc devinable.</summary>
          private string InvitationToken(int code)
          {
               var key = Encoding.UTF8.GetBytes(_configuration["Jwt:Secret"]!);
               var hash = HMACSHA256.HashData(key, Encoding.UTF8.GetBytes($"invitation:{code}"));
               return Convert.ToHexString(hash).ToLowerInvariant();
          }

          public async Task<bool> IsInvitationUsableAsync(int code, string token)
          {
               var valid = CryptographicOperations.FixedTimeEquals(
                   Encoding.UTF8.GetBytes(InvitationToken(code)), Encoding.UTF8.GetBytes(token ?? ""));
               if (!valid)
                    return false;

               // Le lien vaut 7 jours, comme l'annonce l'email.
               var limit = DateTime.UtcNow.AddDays(-7);
               return await _context.UserInvitations.AnyAsync(i =>
                   i.CodeInvint == code && i.UserStatus == "actif" && i.CreatedAt >= limit && i.UserDb == null);
          }

          public async Task<bool> CompleteRegistrationAsync(CreateUserDto userDto)
          {
               PasswordPolicy.Verify(userDto.Passcode);

               if (!await IsInvitationUsableAsync(userDto.CodeInvint, userDto.Token))
                    throw new InvalidOperationException("Cette invitation est invalide, expirée ou déjà utilisée.");

               if (await _context.UserDbs.AnyAsync(u => u.Username == userDto.Username))
                    throw new InvalidOperationException("Ce nom d'utilisateur est déjà pris.");

               await _context.UserDbs.AddAsync(new UserDb
               {
                    Username = userDto.Username,
                    Passcode = PasswordHash.Creer(userDto.Passcode),
                    CodeInvint = userDto.CodeInvint
               });
               await _context.SaveChangesAsync();
               return true;
          }

          private static UserResponseDto ToDto(UserDb user) => new UserResponseDto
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
                    new Claim("UserId", user.Username),
                    new Claim("BranchId", user.BranchId?.ToString() ?? "")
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