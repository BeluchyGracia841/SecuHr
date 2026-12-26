using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;

namespace SecurHR.Core.Security
{
     /// <summary>
     /// Règle du cadre conceptuel : 8 à 20 caractères, avec au moins un symbole,
     /// un chiffre et une majuscule.
     /// </summary>
     public static class PasswordPolicy
     {
          public const string Message =
               "Le mot de passe doit contenir de 8 à 20 caractères, dont au moins une majuscule, un chiffre et un symbole.";

          private const string Upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
          private const string Lower = "abcdefghijkmnpqrstuvwxyz";
          private const string Digits = "23456789";
          private const string Symbols = "!@#$%*?-+=";

          public static bool IsValid(string? password) =>
               password != null &&
               password.Length >= 8 && password.Length <= 20 &&
               password.Any(char.IsUpper) &&
               password.Any(char.IsDigit) &&
               password.Any(c => !char.IsLetterOrDigit(c) && !char.IsWhiteSpace(c));

          public static void Verify(string? password)
          {
               if (!IsValid(password))
                    throw new InvalidOperationException(Message);
          }

          /// <summary>
          /// Mot de passe de réinitialisation : 15 caractères, dont au moins
          /// 2 chiffres, 1 majuscule et 2 symboles.
          /// </summary>
          public static string Generate()
          {
               var chars = new List<char>();
               chars.AddRange(RandomNumberGenerator.GetItems<char>(Upper, 1));
               chars.AddRange(RandomNumberGenerator.GetItems<char>(Digits, 2));
               chars.AddRange(RandomNumberGenerator.GetItems<char>(Symbols, 2));
               chars.AddRange(RandomNumberGenerator.GetItems<char>(Upper + Lower + Digits, 10));
               var result = chars.ToArray();
               RandomNumberGenerator.Shuffle<char>(result);
               return new string(result);
          }
     }
}
