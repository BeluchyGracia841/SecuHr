using Microsoft.AspNetCore.Authorization;
using SecurHR.Core.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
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
          [EnableRateLimiting("auth")]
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

          [HttpPost("register")]
          [EnableRateLimiting("auth")]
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
          [EnableRateLimiting("auth")]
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
          [EnableRateLimiting("auth")]
          public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto forgotPasswordDto)
          {
               await _authService.SendAccessCodeAsync(forgotPasswordDto.Email);
               return ApiResponse(true, "Si cet email correspond à un compte actif, un code vient d'y être envoyé.");
          }

          /// <summary>Accès oublié : le code reçu par email connecte l'utilisateur.</summary>
          [HttpPost("verify-code")]
          [EnableRateLimiting("auth")]
          public async Task<IActionResult> VerifyCode([FromBody] VerifyCodeDto dto)
          {
               try
               {
                    var user = await _authService.LoginWithCodeAsync(dto);
                    var token = await _authService.GenerateJwtTokenAsync(user);
                    await _systemSettingsService.LogAsync("Connexion", user.Username, "Double facteur", "success", ClientIp, "access");
                    return ApiResponse(new { User = user, Token = token }, "Connexion réussie");
               }
               catch (System.Exception ex)
               {
                    await _systemSettingsService.LogAsync("Connexion échouée", dto.Email, ex.Message, "failed", ClientIp, "access");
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
}
