using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     [Authorize]
     public class UserController : BaseApiController
     {
          private readonly IUserService _userService;

          public UserController(IUserService userService)
          {
               _userService = userService;
          }

          /// <summary>Un admin ne touche ni à un super_admin, ni ne donne ce rôle.</summary>
          private async Task<IActionResult?> DenyIfHigherAsync(string username, string? newRole)
          {
               if (User.IsInRole(AccessRoles.SuperAdmin)) return null;
               var target = await _userService.GetUserByUsernameAsync(username);
               return target.UserRole == AccessRoles.SuperAdmin || newRole == AccessRoles.SuperAdmin
                    ? ApiForbidden("Seul un super_admin peut gérer un super_admin.")
                    : null;
          }

          [HttpGet]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string search = "", [FromQuery] string filter = "")
          {
               var result = await _userService.GetAllAsync(page, pageSize, search, filter);
               return ApiResponse(result);
          }

          [HttpGet("{username}")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> GetByUsername(string username)
          {
               try
               {
                    var result = await _userService.GetUserByUsernameAsync(username);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpGet("email/{email}")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> GetByEmail(string email)
          {
               try
               {
                    var result = await _userService.GetUserByEmailAsync(email);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiNotFound(ex.Message);
               }
          }

          [HttpPost("invite")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> Invite([FromBody] CreateUserInvitationDto invitationDto)
          {
               try
               {
                    if (!User.IsInRole(AccessRoles.SuperAdmin))
                    {
                         // Un admin n'administre que sa branche et ne crée pas plus haut que lui.
                         if (invitationDto.UserRole == AccessRoles.SuperAdmin)
                              return ApiForbidden("Seul un super_admin peut inviter un super_admin.");
                         invitationDto.BranchId = int.TryParse(User.FindFirst("BranchId")?.Value, out var b) ? b : null;
                    }

                    var result = await _userService.InviteUserAsync(invitationDto);
                    return ApiResponse(result, result.EmailSent
                        ? "Invitation envoyée avec succès"
                        : "Invitation créée, mais l'email n'a pas pu être envoyé : transmettez le lien vous-même.");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("register")]
          [AllowAnonymous]
          public async Task<IActionResult> Register([FromBody] CreateUserDto userDto)
          {
               try
               {
                    var result = await _userService.CompleteUserRegistrationAsync(userDto);
                    if (result)
                         return ApiNoContent("Compte créé avec succès");
                    return ApiBadRequest("Impossible de créer le compte");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPut("{username}")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> Update(string username, [FromBody] UpdateUserDto updateDto)
          {
               try
               {
                    var denied = await DenyIfHigherAsync(username, updateDto.UserRole);
                    if (denied != null) return denied;
                    var result = await _userService.UpdateAsync(username, updateDto);
                    return ApiResponse(result, "Utilisateur mis à jour avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{username}/role")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> UpdateRole(string username, [FromBody] UpdateUserRoleDto roleDto)
          {
               try
               {
                    var result = await _userService.UpdateUserRoleAsync(username, roleDto.Role);
                    if (result)
                         return ApiNoContent("Rôle mis à jour avec succès");
                    return ApiNotFound("Utilisateur non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPatch("{username}/status")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> UpdateStatus(string username, [FromBody] UpdateUserStatusDto statusDto)
          {
               try
               {
                    var denied = await DenyIfHigherAsync(username, null);
                    if (denied != null) return denied;
                    var result = await _userService.UpdateUserStatusAsync(username, statusDto.Status);
                    if (result)
                         return ApiNoContent("Statut mis à jour avec succès");
                    return ApiNotFound("Utilisateur non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{username}/change-password")]
          [Authorize]
          public async Task<IActionResult> ChangePassword(string username, [FromBody] ChangePasswordDto changeDto)
          {
               if (!string.Equals(username, User.Identity?.Name, System.StringComparison.OrdinalIgnoreCase))
                    return ApiForbidden("Vous ne pouvez changer que votre propre mot de passe.");
               try
               {
                    var result = await _userService.ChangeUserPasswordAsync(username, changeDto.OldPassword, changeDto.NewPassword);
                    if (result)
                         return ApiNoContent("Mot de passe modifié avec succès");
                    return ApiBadRequest("Impossible de modifier le mot de passe");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("{username}/reset-password")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> ResetPassword(string username)
          {
               try
               {
                    var denied = await DenyIfHigherAsync(username, null);
                    if (denied != null) return denied;
                    var result = await _userService.ResetUserPasswordAsync(username);
                    return ApiResponse(result, "Mot de passe réinitialisé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpGet("invitation/{code}/validate")]
          [AllowAnonymous]
          public async Task<IActionResult> ValidateInvitation(int code, [FromQuery] string token = "")
          {
               try
               {
                    var result = await _userService.ValidateInvitationCodeAsync(code, token);
                    return ApiResponse(result);
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpDelete("{username}")]
          [Authorize(Roles = AccessRoles.SuperAdminOnly)]
          public async Task<IActionResult> Delete(string username)
          {
               try
               {
                    var result = await _userService.DeleteAsync(username);
                    if (result)
                         return ApiNoContent("Utilisateur supprimé avec succès");
                    return ApiNotFound("Utilisateur non trouvé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }
     }

     public class UpdateUserRoleDto
     {
          public string Role { get; set; }
     }

     public class UpdateUserStatusDto
     {
          public string Status { get; set; }
     }

     public class ChangePasswordDto
     {
          public string OldPassword { get; set; }
          public string NewPassword { get; set; }
     }
}
