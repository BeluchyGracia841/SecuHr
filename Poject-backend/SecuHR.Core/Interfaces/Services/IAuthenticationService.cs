using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service d'authentification
     /// </summary>
     public interface IAuthenticationService
     {
          Task<UserResponseDto> LoginAsync(LoginDto loginDto);
          Task<bool> ValidateCredentialsAsync(string username, string password);
          Task<string> GenerateResetCodeAsync(string email);
          Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto);
          Task<bool> SendInvitationAsync(CreateUserInvitationDto invitationDto);
          Task<bool> CompleteRegistrationAsync(CreateUserDto userDto);
          Task<bool> LogoutAsync(string username);
          Task<bool> IsTokenValidAsync(string token);
          Task<string> GenerateJwtTokenAsync(UserResponseDto user);
     }
}