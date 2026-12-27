using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SecuHR.Core.Interfaces.Services;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Core.Models;
using SecurHR.Core.Security;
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
          private readonly ICurrentUser _user;

          public UserService(
              SecurHRDbContext context,
              IMapper mapper,
              IEmailService emailService,
              IAuthenticationService authService,
              ICurrentUser user) : base(context, mapper)
          {
               _emailService = emailService;
               _authService = authService;
               _user = user;
          }

          /// <summary>
          /// Un admin n'administre qu'une branche (§IX) : les comptes des autres
          /// branches n'existent pas pour lui, en lecture comme en modification.
          /// </summary>
          private IQueryable<UserDb> VisibleUsers => _context.UserDbs
              .Include(u => u.UserInvitation)
              .Where(u => !_user.IsRestricted || u.UserInvitation.BranchId == _user.BranchId);

          // Surcharge : BaseService.GetAllAsync() interroge UserDb sans .Include(UserInvitation),
          // or UserResponseDto (FirstName, Email, UserRole...) vient entièrement de la navigation
          // UserInvitation - sans ce .Include() ces champs remontent tous à null.
          public override async Task<PagedResultDto<UserResponseDto>> GetAllAsync(int page = 1, int pageSize = 10, string search = "", string filter = "")
          {
               var query = VisibleUsers;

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
                   .OrderBy(u => u.Username)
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
               var user = await VisibleUsers
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               return _mapper.Map<UserResponseDto>(user);
          }

          public async Task<UserResponseDto> GetUserByEmailAsync(string email)
          {
               var user = await _context.UserInvitations
                   .FirstOrDefaultAsync(u => u.Email == email &&
                       (!_user.IsRestricted || u.BranchId == _user.BranchId));

               if (user == null)
                    throw new KeyNotFoundException($"Aucun utilisateur trouvé avec l'email '{email}'.");

               return _mapper.Map<UserResponseDto>(user);
          }

          public async Task<InvitationResultDto> InviteUserAsync(CreateUserInvitationDto invitationDto)
          {
               return await _authService.SendInvitationAsync(invitationDto);
          }

          public async Task<bool> CompleteUserRegistrationAsync(CreateUserDto userDto)
          {
               return await _authService.CompleteRegistrationAsync(userDto);
          }

          public async Task<PasswordResetResultDto> ResetUserPasswordAsync(string username)
          {
               var user = await VisibleUsers
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               var temporary = PasswordPolicy.Generate();
               user.Passcode = PasswordHash.Creer(temporary);
               await _context.SaveChangesAsync();

               try
               {
                    await _emailService.SendEmailAsync(user.UserInvitation.Email,
                        "Réinitialisation de votre mot de passe - SecuHR",
                        $"<p>Votre nouveau mot de passe temporaire est : <strong>{WebUtility.HtmlEncode(temporary)}</strong></p>" +
                        "<p>Connectez-vous puis changez-le depuis votre profil.</p>");
                    return new PasswordResetResultDto { EmailSent = true };
               }
               catch (Exception ex)
               {
                    // Le mot de passe est déjà changé : sans email, l'administrateur doit
                    // pouvoir le transmettre, sinon l'utilisateur est bloqué dehors.
                    Console.WriteLine($"[ResetUserPasswordAsync] Email non envoyé : {ex.Message}");
                    return new PasswordResetResultDto { EmailSent = false, TemporaryPassword = temporary };
               }
          }

          public async Task<bool> ChangeUserPasswordAsync(string username, string oldPassword, string newPassword)
          {
               var user = await _context.UserDbs
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{username}' n'existe pas.");

               PasswordPolicy.Verify(newPassword);

               if (!PasswordHash.Verifier(oldPassword, user.Passcode, out _))
                    throw new InvalidOperationException("Ancien mot de passe incorrect.");

               user.Passcode = PasswordHash.Creer(newPassword);
               user.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public async Task<bool> UpdateUserRoleAsync(string username, string newRole)
          {
               var user = await VisibleUsers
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
               var user = await VisibleUsers
                   .FirstOrDefaultAsync(u => u.Username == username);

               if (user == null)
                    return false;

               user.UserInvitation.UserStatus = status;
               user.UserInvitation.UpdatedAt = DateTime.UtcNow;

               await _context.SaveChangesAsync();

               return true;
          }

          public Task<bool> ValidateInvitationCodeAsync(int code, string token) =>
               _authService.IsInvitationUsableAsync(code, token);

          // Fonction, rôle et statut vivent dans user_invitation : la mise à jour
          // générique ne touchait que user_db et ne changeait donc rien.
          public override async Task<UserResponseDto> UpdateAsync(object id, UpdateUserDto dto)
          {
               var user = await VisibleUsers
                   .FirstOrDefaultAsync(u => u.Username == (string)id);

               if (user == null)
                    throw new KeyNotFoundException($"L'utilisateur '{id}' n'existe pas.");

               if (!string.IsNullOrWhiteSpace(dto.Fonction)) user.UserInvitation.Fonction = dto.Fonction;
               if (!string.IsNullOrWhiteSpace(dto.UserRole))
               {
                    if (!AccessRoles.Any.Split(',').Contains(dto.UserRole))
                         throw new InvalidOperationException("Rôle inconnu.");
                    user.UserInvitation.UserRole = dto.UserRole;
               }
               if (dto.UserStatus is "actif" or "inactif") user.UserInvitation.UserStatus = dto.UserStatus;

               await _context.SaveChangesAsync();
               return _mapper.Map<UserResponseDto>(user);
          }
     }
}
