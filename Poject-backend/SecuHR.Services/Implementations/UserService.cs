using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecuHR.Services.Implementations;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Data;
using System;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace SecurHR.Services.Implementations
{
     public class UserService : BaseService<UserDb, CreateUserDto, UpdateUserDto, UserResponseDto>, IUserService
     {
          private readonly IEmailService _emailService;
          private readonly IAuthenticationService _authService;

          public UserService(
              SecurHRDbContext context,
              IMapper mapper,
              IEmailService emailService,
              IAuthenticationService authService) : base(context, mapper)
          {
               _emailService = emailService;
               _authService = authService;
          }

          // Surcharge : BaseService.GetAllAsync() interroge UserDb sans .Include(UserInvitation),
          // or UserResponseDto (FirstName, Email, UserRole...) vient entièrement de la navigation
          // UserInvitation - sans ce .Include() ces champs remontent tous à null.
          public override async Task<PagedResultDto<UserResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = _context.UserDbs.Include(u => u.UserInvitation).AsQueryable();

               if (!string.IsNullOrEmpty(search))
               {
                    query = query.Where(u =>
                        u.Username.Contains(search) ||
                        u.UserInvitation.FirstName.Contains(search) ||
                        u.UserInvitation.LastName.Contains(search) ||
                        u.UserInvitation.Email.Contains(search));
               }

               if (!string.IsNullOrEmpty(filter))
               {
                    query = query.Where(u => u.UserInvitation.UserStatus == filter || u.UserInvitation.UserRole == filter);
               }

               var totalCount = await query.CountAsync();
               var items = await query
                   .Skip((page - 1) * pageSize)
                   .Take(pageSize)
                   .ToListAsync();

               return new PagedResultDto<UserResponseDto>
               {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
                    Items = _mapper.Map<System.Collections.Generic.List<UserResponseDto>>(items)
               };
          }

          public async Task<UserResponseDto> GetUserByUsernameAsync(string username)
          {
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               return _mapper.Map<UserResponseDto>(user);
          }

          public async Task<UserResponseDto> GetUserByEmailAsync(string email)
          {
               var user = await _context.UserInvitations
                   .FirstOrDefaultAsync(u => u.Email == email);

               if (user == null)
                    throw new KeyNotFoundException($"Aucun utilisateur trouvé avec l'email '{email}'.");

               return _mapper.Map<UserResponseDto>(user);
          }

          public async Task<bool> InviteUserAsync(CreateUserInvitationDto invitationDto)
          {
               return await _authService.SendInvitationAsync(invitationDto);
          }

          public async Task<bool> CompleteUserRegistrationAsync(CreateUserDto userDto)
          {
               return await _authService.CompleteRegistrationAsync(userDto);
          }

          // ✅ CORRIGÉ : Retourne bool
          // ✅ SOLUTION DE SECOURS - Utiliser SendAsync au lieu de SendPasswordResetEmailAsync
          public async Task<bool> ResetUserPasswordAsync(string username)
          {
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               var tempPassword = GenerateRandomPassword(15);

               user.Passcode = HashPassword(tempPassword);
               user.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               // ✅ SOLUTION DE SECOURS : Envoyer manuellement l'email
               try
               {
                    // Envoyer l'email directement
                    await SendEmailAsync(user.UserInvitation.Email,
                        "Réinitialisation de votre mot de passe",
                        $"Votre nouveau mot de passe temporaire est : {tempPassword}");
                    return true;
               }
               catch
               {
                    return false;
               }
          }

          // ✅ Méthode d'envoi d'email directe
          private async Task<bool> SendEmailAsync(string toEmail, string subject, string body)
          {
               try
               {
                    // Configurer le client SMTP
                    var smtpServer = "smtp.gmail.com";
                    var smtpPort = 587;
                    var smtpUsername = "votre-email@gmail.com";
                    var smtpPassword = "votre-mot-de-passe";

                    using var client = new SmtpClient(smtpServer, smtpPort)
                    {
                         EnableSsl = true,
                         Credentials = new NetworkCredential(smtpUsername, smtpPassword)
                    };

                    var mailMessage = new MailMessage
                    {
                         From = new MailAddress("votre-email@gmail.com", "SecuHR"),
                         Subject = subject,
                         Body = body,
                         IsBodyHtml = true
                    };

                    mailMessage.To.Add(toEmail);

                    await client.SendMailAsync(mailMessage);
                    return true;
               }
               catch (Exception ex)
               {
                    Console.WriteLine($"Erreur lors de l'envoi de l'email: {ex.Message}");
                    return false;
               }
          }

          public async Task<bool> ChangeUserPasswordAsync(string username, string oldPassword, string newPassword)
          {
               var user = await _context.UserDbs
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               if (!VerifyPassword(oldPassword, user.Passcode))
                    throw new InvalidOperationException("Ancien mot de passe incorrect.");

               user.Passcode = HashPassword(newPassword);
               user.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UpdateUserRoleAsync(string username, string newRole)
          {
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    return false;

               user.UserInvitation.UserRole = newRole;
               user.UserInvitation.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UpdateUserStatusAsync(string username, string status)
          {
               var user = await _context.UserDbs
                   .Include(u => u.UserInvitation)
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    return false;

               user.UserInvitation.UserStatus = status;
               user.UserInvitation.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> ValidateInvitationCodeAsync(int code)
          {
               var invitation = await _context.UserInvitations
                   .FirstOrDefaultAsync(u => u.CodeInvint == code);

               return invitation != null && invitation.UserStatus == "actif";
          }

          public async Task<string> GenerateResetTokenAsync(string email)
          {
               return await _authService.GenerateResetCodeAsync(email);
          }

          // ✅ CORRIGÉ : Retourne bool
          // ✅ Alternative avec try-catch
          public async Task<bool> SendPasswordResetEmailAsync(string email)
          {
               try
               {
                    var code = await GenerateResetTokenAsync(email);

                    // Appeler la méthode void
                    await _emailService.SendPasswordResetEmailAsync(email, code);

                    // ✅ Retourner true car l'opération a réussi (pas d'exception)
                    return true;
               }
               catch (Exception ex)
               {
                    Console.WriteLine($"Erreur lors de l'envoi de l'email: {ex.Message}");
                    return false;
               }
          }

          private string GenerateRandomPassword(int length)
          {
               const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
               var random = new Random();
               return new string(Enumerable.Repeat(chars, length)
                   .Select(s => s[random.Next(s.Length)]).ToArray());
          }

          private string HashPassword(string password)
          {
               using var sha256 = SHA256.Create();
               var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
               return Convert.ToBase64String(hashedBytes);
          }

          private bool VerifyPassword(string password, string hashedPassword)
          {
               return HashPassword(password) == hashedPassword;
          }
     }
}