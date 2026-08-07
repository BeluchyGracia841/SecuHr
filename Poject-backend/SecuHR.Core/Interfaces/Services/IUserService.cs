using SecurHR.Core.DTOs.Requests;
using SecurHR.Core.DTOs.Responses;
using SecurHR.Core.Interfaces;
using System.Threading.Tasks;

namespace SecurHR.Core.Interfaces.Services
{
     /// <summary>
     /// Service de gestion des utilisateurs
     /// </summary>
     public interface IUserService : IBaseService<CreateUserDto, UpdateUserDto, UserResponseDto>
     {
          Task<UserResponseDto> GetUserByUsernameAsync(string username);
          Task<UserResponseDto> GetUserByEmailAsync(string email);
          Task<bool> InviteUserAsync(CreateUserInvitationDto invitationDto);
          Task<bool> CompleteUserRegistrationAsync(CreateUserDto userDto);
          Task<bool> ResetUserPasswordAsync(string username);
          Task<bool> ChangeUserPasswordAsync(string username, string oldPassword, string newPassword);
          Task<bool> UpdateUserRoleAsync(string username, string newRole);
          Task<bool> UpdateUserStatusAsync(string username, string status);
          Task<bool> ValidateInvitationCodeAsync(int code);
          Task<string> GenerateResetTokenAsync(string email);
          Task<bool> SendPasswordResetEmailAsync(string email);
     }
}