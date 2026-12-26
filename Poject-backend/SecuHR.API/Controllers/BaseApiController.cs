using Microsoft.AspNetCore.Mvc;
using SecurHR.Core.DTOs.Responses;
using System.Net;

namespace SecurHR.API.Controllers
{
     [ApiController]
     [Route("api/[controller]")]
     [Produces("application/json")]
     public abstract class BaseApiController : ControllerBase
     {
          protected IActionResult ApiResponse<T>(T data, string message = null, HttpStatusCode statusCode = HttpStatusCode.OK)
          {
               return StatusCode((int)statusCode, new ApiResponse<T>
               {
                    Success = true,
                    Data = data,
                    Message = message
               });
          }

          /// <summary>
          /// Traduit une erreur de règle métier en réponse claire. Une erreur de base de
          /// données garde son détail dans les journaux, pas à l'écran.
          /// </summary>
          protected async Task<IActionResult> Attempt(Func<Task<IActionResult>> action)
          {
               try
               {
                    return await action();
               }
               catch (KeyNotFoundException ex)
               {
                    return ApiNotFound(ex.Message);
               }
               catch (InvalidOperationException ex)
               {
                    return ApiBadRequest(ex.Message);
               }
          }

          protected IActionResult ApiError(string message, HttpStatusCode statusCode = HttpStatusCode.BadRequest, object errors = null)
          {
               return StatusCode((int)statusCode, new ApiResponse<object>
               {
                    Success = false,
                    Message = message,
                    Errors = errors
               });
          }

          protected IActionResult ApiCreated<T>(T data, string message = null)
          {
               return StatusCode((int)HttpStatusCode.Created, new ApiResponse<T>
               {
                    Success = true,
                    Data = data,
                    Message = message ?? "Créé avec succès"
               });
          }

          protected IActionResult ApiNoContent(string message = null)
          {
               return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>
               {
                    Success = true,
                    Message = message ?? "Opération réussie"
               });
          }

          protected IActionResult ApiNotFound(string message = null)
          {
               return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<object>
               {
                    Success = false,
                    Message = message ?? "Ressource non trouvée"
               });
          }

          protected IActionResult ApiBadRequest(string message, object errors = null)
          {
               return StatusCode((int)HttpStatusCode.BadRequest, new ApiResponse<object>
               {
                    Success = false,
                    Message = message,
                    Errors = errors
               });
          }

          protected IActionResult ApiUnauthorized(string message = null)
          {
               return StatusCode((int)HttpStatusCode.Unauthorized, new ApiResponse<object>
               {
                    Success = false,
                    Message = message ?? "Non autorisé"
               });
          }

          protected IActionResult ApiForbidden(string message = null)
          {
               return StatusCode((int)HttpStatusCode.Forbidden, new ApiResponse<object>
               {
                    Success = false,
                    Message = message ?? "Accès interdit"
               });
          }
     }

     public class ApiResponse<T>
     {
          public bool Success { get; set; }
          public string Message { get; set; }
          public T Data { get; set; }
          public object Errors { get; set; }
          public DateTime Timestamp { get; set; } = DateTime.UtcNow;
     }
}