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
          Task SendAccessCodeAsync(string email);
          Task<UserResponseDto> LoginWithCodeAsync(VerifyCodeDto dto);
          Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto);
          Task<InvitationResultDto> SendInvitationAsync(CreateUserInvitationDto invitationDto);
          Task<bool> CompleteRegistrationAsync(CreateUserDto userDto);
          Task<bool> IsInvitationUsableAsync(int code, string token);
          Task<bool> LogoutAsync(string username);
          Task<bool> IsTokenValidAsync(string token);
          Task<string> GenerateJwtTokenAsync(UserResponseDto user);
     }
}