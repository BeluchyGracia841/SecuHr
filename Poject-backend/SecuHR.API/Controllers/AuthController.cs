using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.Interfaces.Services;
using System.Threading.Tasks;

namespace SecurHR.API.Controllers
{
     public class AuthController : BaseApiController
     {
          private readonly IAuthenticationService _authService;
          private readonly IUserService _userService;
          private readonly ISystemSettingsService _systemSettingsService;

          public AuthController(IAuthenticationService authService, IUserService userService, ISystemSettingsService systemSettingsService)
          {
               _authService = authService;
               _userService = userService;
               _systemSettingsService = systemSettingsService;
          }

          private string ClientIp => HttpContext.Connection.RemoteIpAddress?.ToString() ?? "";

          [HttpPost("login")]
          public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
          {
               try
               {
                    var user = await _authService.LoginAsync(loginDto);
                    var token = await _authService.GenerateJwtTokenAsync(user);

                    await _systemSettingsService.LogAsync("Connexion", loginDto.Username, "Connexion réussie", "success", ClientIp, "access");
                    return ApiResponse(new { User = user, Token = token }, "Connexion réussie");
               }
               catch (System.UnauthorizedAccessException ex)
               {
                    await _systemSettingsService.LogAsync("Connexion échouée", loginDto.Username, ex.Message, "failed", ClientIp, "access");
                    return ApiUnauthorized(ex.Message);
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("invite")]
          [Authorize(Roles = AccessRoles.AdminOnly)]
          public async Task<IActionResult> InviteUser([FromBody] CreateUserInvitationDto invitationDto)
          {
               try
               {
                    var result = await _authService.SendInvitationAsync(invitationDto);
                    return ApiResponse(result, "Invitation envoyée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("register")]
          public async Task<IActionResult> CompleteRegistration([FromBody] CreateUserDto userDto)
          {
               try
               {
                    var result = await _authService.CompleteRegistrationAsync(userDto);
                    return ApiResponse(result, "Inscription complétée avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("reset-password")]
          public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto resetPasswordDto)
          {
               try
               {
                    var result = await _authService.ResetPasswordAsync(resetPasswordDto);
                    return ApiResponse(result, "Mot de passe réinitialisé avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("forgot-password")]
          public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto forgotPasswordDto)
          {
               try
               {
                    var code = await _authService.GenerateResetCodeAsync(forgotPasswordDto.Email);
                    return ApiResponse(new { ResetCode = code }, "Code de réinitialisation envoyé");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpPost("logout")]
          [Authorize]
          public async Task<IActionResult> Logout()
          {
               var username = User.Identity?.Name ?? "";
               await _authService.LogoutAsync(username);
               await _systemSettingsService.LogAsync("Déconnexion", username, "", "success", ClientIp, "access");
               return ApiNoContent("Déconnexion réussie");
          }

          [HttpPost("refresh-token")]
          public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenDto refreshTokenDto)
          {
               try
               {
                    // Logique de rafraîchissement du token
                    // À implémenter selon les besoins
                    return ApiResponse(new { Token = "new_token" }, "Token rafraîchi avec succès");
               }
               catch (System.Exception ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          [HttpGet("validate-token")]
          public async Task<IActionResult> ValidateToken([FromQuery] string token)
          {
               var isValid = await _authService.IsTokenValidAsync(token);
               return ApiResponse(new { IsValid = isValid });
          }
     }

     public class ForgotPasswordDto
     {
          public string Email { get; set; }
     }

     public class RefreshTokenDto
     {
          public string Token { get; set; }
     }
}