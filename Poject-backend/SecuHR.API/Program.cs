using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
//using SecuHR.Core.Interfaces.Services;
using SecuHR.Data;
using SecuHR.Services.Implementations;
//using SecuHR.Services.Mappings;
using SecurHR.Core.Interfaces.Services;
using SecurHR.Data;
using SecurHR.Services.Implementations;
using SecurHR.Services.Mappings;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ============================================
// 1. CONFIGURATION DE LA BASE DE DONNÉES
// ============================================
builder.Services.AddDbContext<SecurHRDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlOptions =>
        {
             sqlOptions.EnableRetryOnFailure(
                 maxRetryCount: 5,
                 maxRetryDelay: TimeSpan.FromSeconds(30),
                 errorNumbersToAdd: null);
        }));

// ============================================
// 2. CONFIGURATION D'AUTOMAPPER
// ============================================
builder.Services.AddAutoMapper(typeof(MappingProfile));

// ============================================
// 3. INJECTION DES SERVICES
// ============================================

// Services d'authentification
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<IEmailService, EmailService>();  // ← Maintenant IEmailService est dans Core

// Services de base
builder.Services.AddScoped<IBranchService, BranchService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IFunctionService, FunctionService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IOvertimeService, OvertimeService>();
builder.Services.AddScoped<IBenefitService, BenefitService>();
builder.Services.AddScoped<ISalaryLoanService, SalaryLoanService>();
builder.Services.AddScoped<IDeductibleService, DeductibleService>();
builder.Services.AddScoped<IFormulaService, FormulaService>();
builder.Services.AddScoped<ILeaveService, LeaveService>();
builder.Services.AddScoped<ISanctionService, SanctionService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IAddressService, AddressService>();
builder.Services.AddScoped<IStationService, StationService>();

// Services RH
builder.Services.AddScoped<IApplicantService, ApplicantService>();
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<IEmployeeSalaryService, EmployeeSalaryService>();
builder.Services.AddScoped<IEmployeeLoanService, EmployeeLoanService>();
builder.Services.AddScoped<IEmployeeLeaveService, EmployeeLeaveService>();
builder.Services.AddScoped<IEmployeeAssignmentService, EmployeeAssignmentService>();
builder.Services.AddScoped<IEmployeeSanctionService, EmployeeSanctionService>();
builder.Services.AddScoped<IEmployeeScheduleService, EmployeeScheduleService>();
builder.Services.AddScoped<IEmployeeWorktimeService, EmployeeWorktimeService>();

// Services de paie
builder.Services.AddScoped<IPayrollService, PayrollService>();

// Services d'inventaire
builder.Services.AddScoped<IWeaponService, WeaponService>();
builder.Services.AddScoped<IMunitionService, MunitionService>();
builder.Services.AddScoped<IEquipmentService, EquipmentService>();
builder.Services.AddScoped<IVehicleService, VehicleService>();
builder.Services.AddScoped<IMaterialService, MaterialService>();
builder.Services.AddScoped<IStockEntryService, StockEntryService>();
builder.Services.AddScoped<IStockOutService, StockOutService>();
builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IStockReportService, StockReportService>();

// Services de référence
builder.Services.AddScoped<IReferenceService, ReferenceService>();

// Administration système (Paramètres Système)
builder.Services.AddScoped<ISystemSettingsService, SystemSettingsService>();

// Communication (messages internes / annonces)
builder.Services.AddScoped<ICommunicationService, CommunicationService>();

// ============================================
// 4. CONFIGURATION DE L'AUTHENTIFICATION JWT
// ============================================
var key = Encoding.ASCII.GetBytes(builder.Configuration["Jwt:Secret"] ?? "SuperSecretKeyForSecuHR12345678901234567890");

builder.Services.AddAuthentication(x =>
{
     x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
     x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(x =>
{
     x.RequireHttpsMetadata = false;
     x.SaveToken = true;
     x.TokenValidationParameters = new TokenValidationParameters
     {
          ValidateIssuerSigningKey = true,
          IssuerSigningKey = new SymmetricSecurityKey(key),
          ValidateIssuer = false,
          ValidateAudience = false,
          ClockSkew = TimeSpan.Zero
     };
});

// ============================================
// 5. CONFIGURATION DE LA POLITIQUE DE CORS
// ============================================
builder.Services.AddCors(options =>
{
     options.AddPolicy("AllowAll",
         builder =>
         {
              builder.AllowAnyOrigin()
                    .AllowAnyMethod()
                    .AllowAnyHeader();
         });
});

// ============================================
// 6. CONFIGURATION DES CONTROLEURS
// ============================================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
         options.JsonSerializerOptions.PropertyNamingPolicy = null;
         options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

// ============================================
// 7. CONFIGURATION DE SWAGGER
// ============================================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
     c.SwaggerDoc("v1", new OpenApiInfo
     {
          Title = "SecuHR API",
          Version = "v1",
          Description = "API de gestion des ressources humaines pour agences de sécurité",
          Contact = new OpenApiContact
          {
               Name = "SecuHR Team",
               Email = "support@securh.com"
          }
     });

     c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
     {
          Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token.",
          Name = "Authorization",
          In = ParameterLocation.Header,
          Type = SecuritySchemeType.ApiKey,
          Scheme = "Bearer"
     });

     c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ============================================
// 8. PIPELINE DE L'APPLICATION
// ============================================

// Middleware de gestion des erreurs global
app.UseExceptionHandler(errorApp =>
{
     errorApp.Run(async context =>
     {
          context.Response.StatusCode = 500;
          context.Response.ContentType = "application/json";
          var error = new
          {
               Success = false,
               Message = "Une erreur interne est survenue.",
               Timestamp = DateTime.UtcNow
          };
          await context.Response.WriteAsJsonAsync(error);
     });
});

// Swagger (seulement en développement)
if (app.Environment.IsDevelopment())
{
     app.UseSwagger();
     app.UseSwaggerUI(c =>
     {
          c.SwaggerEndpoint("/swagger/v1/swagger.json", "SecuHR API V1");
          c.RoutePrefix = "swagger";
     });
}

app.UseHttpsRedirection();

app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// ============================================
// 9. DÉMARRAGE DE L'APPLICATION
// ============================================
app.Run();