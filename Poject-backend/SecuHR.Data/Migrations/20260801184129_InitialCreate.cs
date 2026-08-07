using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SecuHR.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "address",
                columns: table => new
                {
                    AddressCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Number = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Street1 = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    Street2 = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    City = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    State = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    Country = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CompleteAddress = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    Category = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_address", x => x.AddressCode);
                });

            migrationBuilder.CreateTable(
                name: "branch",
                columns: table => new
                {
                    BranchId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BranchName = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchAddress = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    BranchPhone1 = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchPhone2 = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchEmail = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    BranchSite = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    BranchManager = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    BranchStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    BranchLogo = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_branch", x => x.BranchId);
                });

            migrationBuilder.CreateTable(
                name: "function",
                columns: table => new
                {
                    FuncCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FuncName = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    FuncDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_function", x => x.FuncCode);
                });

            migrationBuilder.CreateTable(
                name: "password_reset_tokens",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Code = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    Expiration = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsUsed = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_password_reset_tokens", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "third_reference",
                columns: table => new
                {
                    TrefCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RefFullname = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    RefTitle = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    RefOrganizations = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    RefEmail = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    RefPhone = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    AddressCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_third_reference", x => x.TrefCode);
                    table.ForeignKey(
                        name: "FK_third_reference_address_AddressCode",
                        column: x => x.AddressCode,
                        principalTable: "address",
                        principalColumn: "AddressCode");
                });

            migrationBuilder.CreateTable(
                name: "benefit",
                columns: table => new
                {
                    BenefitCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BenefitName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    BenefitDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    BenefitEligibility = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_benefit", x => x.BenefitCode);
                    table.ForeignKey(
                        name: "FK_benefit_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "deductible",
                columns: table => new
                {
                    DeductCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DeductName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DeductAbrev = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    DeductType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DeductBearer = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DeductComment = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    AppParameter = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_deductible", x => x.DeductCode);
                    table.ForeignKey(
                        name: "FK_deductible_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "department",
                columns: table => new
                {
                    DeptCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DeptName = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    DeptDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    DeptStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    DeptLead = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_department", x => x.DeptCode);
                    table.ForeignKey(
                        name: "FK_department_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "employee_pi",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpFirstname = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    EmpLastname = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    EmpPhone1 = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    EmpPhone2 = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    EmpEmail = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    EmpBloodg = table.Column<string>(type: "nvarchar(3)", maxLength: 3, nullable: false),
                    EmpMstatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpId = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    EmpIdType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpSex = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpHiringDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpBirthDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpStatus = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    AddressCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_pi", x => x.EmpCode);
                    table.ForeignKey(
                        name: "FK_employee_pi_address_AddressCode",
                        column: x => x.AddressCode,
                        principalTable: "address",
                        principalColumn: "AddressCode");
                    table.ForeignKey(
                        name: "FK_employee_pi_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "equipment",
                columns: table => new
                {
                    EqSerie = table.Column<string>(type: "nvarchar(22)", maxLength: 22, nullable: false),
                    EqMark = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EqModel = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EqType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EqRef = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EqCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    EqStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_equipment", x => x.EqSerie);
                    table.ForeignKey(
                        name: "FK_equipment_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "leaves",
                columns: table => new
                {
                    LvCode = table.Column<string>(type: "nvarchar(4)", maxLength: 4, nullable: false),
                    LvName = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    LvDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    LvDuration = table.Column<int>(type: "int", nullable: false),
                    LvPmtTerm = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    LvCumulent = table.Column<int>(type: "int", nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_leaves", x => x.LvCode);
                    table.ForeignKey(
                        name: "FK_leaves_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "materials",
                columns: table => new
                {
                    MatCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MatType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MatPackage = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    MatCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    MatStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_materials", x => x.MatCode);
                    table.ForeignKey(
                        name: "FK_materials_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "munition",
                columns: table => new
                {
                    MntCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MntCaliber = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    MntPackage = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    MntCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    MntStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_munition", x => x.MntCode);
                    table.ForeignKey(
                        name: "FK_munition_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "overtime",
                columns: table => new
                {
                    OtAbrev = table.Column<string>(type: "nvarchar(3)", maxLength: 3, nullable: false),
                    OtDesc = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    ScheduleName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    OtFreq = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    OtAppTime = table.Column<int>(type: "int", nullable: false),
                    OtRate = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    OtComment = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_overtime", x => x.OtAbrev);
                    table.ForeignKey(
                        name: "FK_overtime_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "payroll",
                columns: table => new
                {
                    PyrCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    PyrDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PyrName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    PyrStartdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PyrEnddate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PyrStatus = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    PyrTgsalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    OtherTearnings = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PyrTwidthdraw = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PyrTsnalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_payroll", x => x.PyrCode);
                    table.ForeignKey(
                        name: "FK_payroll_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "salary_loan",
                columns: table => new
                {
                    SlCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SlName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SlDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    SlCategory = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    SlEligibility = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salary_loan", x => x.SlCode);
                    table.ForeignKey(
                        name: "FK_salary_loan_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "sanction",
                columns: table => new
                {
                    SancCode = table.Column<string>(type: "nvarchar(4)", maxLength: 4, nullable: false),
                    SancName = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    SancDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    SancValue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sanction", x => x.SancCode);
                    table.ForeignKey(
                        name: "FK_sanction_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "schedule",
                columns: table => new
                {
                    SchedName = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    SchedAbrev = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    SchedDescrip = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    StartDayInitial = table.Column<int>(type: "int", nullable: false),
                    SchedStartTime = table.Column<TimeSpan>(type: "time", nullable: false),
                    EndDayInitial = table.Column<int>(type: "int", nullable: false),
                    SchedEndTime = table.Column<TimeSpan>(type: "time", nullable: false),
                    OvertimeStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    OvertimeMethod = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    OvertimeStartHour = table.Column<int>(type: "int", nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_schedule", x => x.SchedName);
                    table.ForeignKey(
                        name: "FK_schedule_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "station",
                columns: table => new
                {
                    Scode = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    Sname = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ScontactName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    ScontactTitle = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ScontactPhone = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    ScontactEmail = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SopenDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SaddressCode = table.Column<int>(type: "int", nullable: true),
                    Saddress = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    ClosureDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_station", x => x.Scode);
                    table.ForeignKey(
                        name: "FK_station_address_SaddressCode",
                        column: x => x.SaddressCode,
                        principalTable: "address",
                        principalColumn: "AddressCode");
                    table.ForeignKey(
                        name: "FK_station_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "user_invitation",
                columns: table => new
                {
                    CodeInvint = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Fonction = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    UserRole = table.Column<string>(type: "nvarchar(13)", maxLength: 13, nullable: false),
                    UserStatus = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_invitation", x => x.CodeInvint);
                    table.ForeignKey(
                        name: "FK_user_invitation_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "vehicle",
                columns: table => new
                {
                    VhVin = table.Column<string>(type: "nvarchar(17)", maxLength: 17, nullable: false),
                    VhEngineserie = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    VhMark = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    VhModel = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    VhYear = table.Column<int>(type: "int", nullable: false),
                    VhPower = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    VhType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    VhColor = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    VhCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    VhStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_vehicle", x => x.VhVin);
                    table.ForeignKey(
                        name: "FK_vehicle_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "weapon",
                columns: table => new
                {
                    WpSerie = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    WpMark = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    WpModel = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    WpCaliber = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    WpType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    WpCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    WpStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_weapon", x => x.WpSerie);
                    table.ForeignKey(
                        name: "FK_weapon_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "formula",
                columns: table => new
                {
                    FormCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DeductCode = table.Column<int>(type: "int", nullable: false),
                    Parameter = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    ParamValue1 = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ParamValue2 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    AppPercent = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    AppValue = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_formula", x => x.FormCode);
                    table.ForeignKey(
                        name: "FK_formula_deductible_DeductCode",
                        column: x => x.DeductCode,
                        principalTable: "deductible",
                        principalColumn: "DeductCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_benefit",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    BenefitCode = table.Column<int>(type: "int", nullable: false),
                    EmpBnfDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpBnfVal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpBnfPay = table.Column<bool>(type: "bit", nullable: false),
                    EmpBnfComment = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_benefit", x => new { x.EmpCode, x.BenefitCode });
                    table.ForeignKey(
                        name: "FK_employee_benefit_benefit_BenefitCode",
                        column: x => x.BenefitCode,
                        principalTable: "benefit",
                        principalColumn: "BenefitCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_benefit_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_contact_urgence",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ContactFname = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    ContactLname = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ContactNumber = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    ContactLink = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_contact_urgence", x => x.EmpCode);
                    table.ForeignKey(
                        name: "FK_employee_contact_urgence_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_deductible",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DeductCode = table.Column<int>(type: "int", nullable: false),
                    EmpDctEdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpDctStatus = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpDctAmnt = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_deductible", x => new { x.EmpCode, x.DeductCode });
                    table.ForeignKey(
                        name: "FK_employee_deductible_deductible_DeductCode",
                        column: x => x.DeductCode,
                        principalTable: "deductible",
                        principalColumn: "DeductCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_deductible_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_dependent",
                columns: table => new
                {
                    DepCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DepFname = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    DepLname = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    DepSex = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    DepBirthdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DepLink = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    DepPhone = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    DepEmail = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_dependent", x => x.DepCode);
                    table.ForeignKey(
                        name: "FK_employee_dependent_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_doctor_info",
                columns: table => new
                {
                    DocCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DocName = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    DocPhone = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    AddressCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_doctor_info", x => x.DocCode);
                    table.ForeignKey(
                        name: "FK_employee_doctor_info_address_AddressCode",
                        column: x => x.AddressCode,
                        principalTable: "address",
                        principalColumn: "AddressCode");
                    table.ForeignKey(
                        name: "FK_employee_doctor_info_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_experiences",
                columns: table => new
                {
                    ExpCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ExpSdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpEdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpTitle = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    EmployerName = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    EmployerArea = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EmployerCountry = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_experiences", x => x.ExpCode);
                    table.ForeignKey(
                        name: "FK_employee_experiences_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_leave_bal",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpLvAlloc = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpEffecLv = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpLvCons = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLvBal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLeaveStatus = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_leave_bal", x => x.EmpCode);
                    table.ForeignKey(
                        name: "FK_employee_leave_bal_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_offboarding",
                columns: table => new
                {
                    EmpOffCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpOffDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpOffReason = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpOffComment = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_offboarding", x => x.EmpOffCode);
                    table.ForeignKey(
                        name: "FK_employee_offboarding_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_qualifications",
                columns: table => new
                {
                    QCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpStudy = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    StudySdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StudyEdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StudyDuration = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StudyGrade = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_qualifications", x => x.QCode);
                    table.ForeignKey(
                        name: "FK_employee_qualifications_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_salary",
                columns: table => new
                {
                    EmpSalCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpSalSdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpSalType = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpSalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_salary", x => x.EmpSalCode);
                    table.ForeignKey(
                        name: "FK_employee_salary_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_leave",
                columns: table => new
                {
                    EmpLvCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    LeaveCode = table.Column<string>(type: "nvarchar(4)", maxLength: 4, nullable: false),
                    EmpLvSdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpLvEdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpLvDuration = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_leave", x => x.EmpLvCode);
                    table.ForeignKey(
                        name: "FK_employee_leave_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_leave_leaves_LeaveCode",
                        column: x => x.LeaveCode,
                        principalTable: "leaves",
                        principalColumn: "LvCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_payroll",
                columns: table => new
                {
                    PyCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpyrName = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpId = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    EmpyrGsalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpyrOthearnings = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpyrBacklog = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpyrAllwithdraws = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpyrNsalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_payroll", x => new { x.PyCode, x.EmpCode });
                    table.ForeignKey(
                        name: "FK_employee_payroll_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_payroll_payroll_PyCode",
                        column: x => x.PyCode,
                        principalTable: "payroll",
                        principalColumn: "PyrCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_loan",
                columns: table => new
                {
                    EmpLnCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SlCode = table.Column<int>(type: "int", nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpLnDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpLnGrant = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLnInterest = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLnDebt = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLnTerm = table.Column<int>(type: "int", nullable: false),
                    EmpLnLevy = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLnTlevy = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EmpLnStatus = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_loan", x => x.EmpLnCode);
                    table.ForeignKey(
                        name: "FK_employee_loan_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_loan_salary_loan_SlCode",
                        column: x => x.SlCode,
                        principalTable: "salary_loan",
                        principalColumn: "SlCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_sanction",
                columns: table => new
                {
                    EmpSancCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SancCode = table.Column<string>(type: "nvarchar(4)", maxLength: 4, nullable: false),
                    EmpSancDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpSancValue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    SancComment = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_sanction", x => x.EmpSancCode);
                    table.ForeignKey(
                        name: "FK_employee_sanction_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_sanction_sanction_SancCode",
                        column: x => x.SancCode,
                        principalTable: "sanction",
                        principalColumn: "SancCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_schedule",
                columns: table => new
                {
                    EmpSchedCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SchedName = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SchedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StartTime = table.Column<TimeSpan>(type: "time", nullable: false),
                    EndTime = table.Column<TimeSpan>(type: "time", nullable: false),
                    SchedRemark = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_schedule", x => x.EmpSchedCode);
                    table.ForeignKey(
                        name: "FK_employee_schedule_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_schedule_schedule_SchedName",
                        column: x => x.SchedName,
                        principalTable: "schedule",
                        principalColumn: "SchedName",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_assignment",
                columns: table => new
                {
                    AssCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StationCode = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    AssDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    AssStatus = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    AssComment = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_assignment", x => x.AssCode);
                    table.ForeignKey(
                        name: "FK_employee_assignment_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_assignment_station_StationCode",
                        column: x => x.StationCode,
                        principalTable: "station",
                        principalColumn: "Scode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "user_db",
                columns: table => new
                {
                    Username = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    Passcode = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    CodeInvint = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_db", x => x.Username);
                    table.ForeignKey(
                        name: "FK_user_db_user_invitation_CodeInvint",
                        column: x => x.CodeInvint,
                        principalTable: "user_invitation",
                        principalColumn: "CodeInvint",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "status_log",
                columns: table => new
                {
                    SlCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SlDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SlCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SlDescription = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    SlSerie = table.Column<string>(type: "nvarchar(22)", maxLength: 22, nullable: false),
                    WpSerie = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    EqSerie = table.Column<string>(type: "nvarchar(22)", nullable: false),
                    VhVin = table.Column<string>(type: "nvarchar(17)", nullable: false),
                    MntCode = table.Column<int>(type: "int", nullable: true),
                    MatCode = table.Column<int>(type: "int", nullable: true),
                    StlQty = table.Column<int>(type: "int", nullable: false),
                    SlStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SlCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    SlComment = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_status_log", x => x.SlCode);
                    table.ForeignKey(
                        name: "FK_status_log_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                    table.ForeignKey(
                        name: "FK_status_log_equipment_EqSerie",
                        column: x => x.EqSerie,
                        principalTable: "equipment",
                        principalColumn: "EqSerie",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_status_log_materials_MatCode",
                        column: x => x.MatCode,
                        principalTable: "materials",
                        principalColumn: "MatCode");
                    table.ForeignKey(
                        name: "FK_status_log_munition_MntCode",
                        column: x => x.MntCode,
                        principalTable: "munition",
                        principalColumn: "MntCode");
                    table.ForeignKey(
                        name: "FK_status_log_vehicle_VhVin",
                        column: x => x.VhVin,
                        principalTable: "vehicle",
                        principalColumn: "VhVin",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_status_log_weapon_WpSerie",
                        column: x => x.WpSerie,
                        principalTable: "weapon",
                        principalColumn: "WpSerie",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "stock_entry",
                columns: table => new
                {
                    SteCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SteDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SteCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SteName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    SteSerie = table.Column<string>(type: "nvarchar(22)", maxLength: 22, nullable: false),
                    WpSerie = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    EqSerie = table.Column<string>(type: "nvarchar(22)", nullable: false),
                    VhVin = table.Column<string>(type: "nvarchar(17)", nullable: false),
                    MntCode = table.Column<int>(type: "int", nullable: true),
                    MatCode = table.Column<int>(type: "int", nullable: true),
                    SteQty = table.Column<int>(type: "int", nullable: false),
                    SteCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    SteStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_stock_entry", x => x.SteCode);
                    table.ForeignKey(
                        name: "FK_stock_entry_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                    table.ForeignKey(
                        name: "FK_stock_entry_equipment_EqSerie",
                        column: x => x.EqSerie,
                        principalTable: "equipment",
                        principalColumn: "EqSerie",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_entry_materials_MatCode",
                        column: x => x.MatCode,
                        principalTable: "materials",
                        principalColumn: "MatCode");
                    table.ForeignKey(
                        name: "FK_stock_entry_munition_MntCode",
                        column: x => x.MntCode,
                        principalTable: "munition",
                        principalColumn: "MntCode");
                    table.ForeignKey(
                        name: "FK_stock_entry_vehicle_VhVin",
                        column: x => x.VhVin,
                        principalTable: "vehicle",
                        principalColumn: "VhVin",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_entry_weapon_WpSerie",
                        column: x => x.WpSerie,
                        principalTable: "weapon",
                        principalColumn: "WpSerie",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "stock_log",
                columns: table => new
                {
                    StkCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StkDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StkCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StkDescription = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    WpSerie = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    EqSerie = table.Column<string>(type: "nvarchar(22)", nullable: false),
                    VhVin = table.Column<string>(type: "nvarchar(17)", nullable: false),
                    MntCode = table.Column<int>(type: "int", nullable: true),
                    MatCode = table.Column<int>(type: "int", nullable: true),
                    StkInit = table.Column<int>(type: "int", nullable: false),
                    StkIn = table.Column<int>(type: "int", nullable: false),
                    StkOut = table.Column<int>(type: "int", nullable: false),
                    StkOutCategorie = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StkBal = table.Column<int>(type: "int", nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_stock_log", x => x.StkCode);
                    table.ForeignKey(
                        name: "FK_stock_log_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                    table.ForeignKey(
                        name: "FK_stock_log_equipment_EqSerie",
                        column: x => x.EqSerie,
                        principalTable: "equipment",
                        principalColumn: "EqSerie",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_log_materials_MatCode",
                        column: x => x.MatCode,
                        principalTable: "materials",
                        principalColumn: "MatCode");
                    table.ForeignKey(
                        name: "FK_stock_log_munition_MntCode",
                        column: x => x.MntCode,
                        principalTable: "munition",
                        principalColumn: "MntCode");
                    table.ForeignKey(
                        name: "FK_stock_log_vehicle_VhVin",
                        column: x => x.VhVin,
                        principalTable: "vehicle",
                        principalColumn: "VhVin",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_log_weapon_WpSerie",
                        column: x => x.WpSerie,
                        principalTable: "weapon",
                        principalColumn: "WpSerie",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "stock_out",
                columns: table => new
                {
                    StoCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StoDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StoCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StoDescription = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    StoReason = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StoSerie = table.Column<string>(type: "nvarchar(22)", maxLength: 22, nullable: false),
                    WpSerie = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    EqSerie = table.Column<string>(type: "nvarchar(22)", nullable: false),
                    VhVin = table.Column<string>(type: "nvarchar(17)", nullable: false),
                    MntCode = table.Column<int>(type: "int", nullable: true),
                    MatCode = table.Column<int>(type: "int", nullable: true),
                    StoQty = table.Column<int>(type: "int", nullable: false),
                    ConsType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    Scode = table.Column<string>(type: "nvarchar(6)", nullable: false),
                    ConsName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    StoCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    StoStatus = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    StoComment = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_stock_out", x => x.StoCode);
                    table.ForeignKey(
                        name: "FK_stock_out_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                    table.ForeignKey(
                        name: "FK_stock_out_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_out_equipment_EqSerie",
                        column: x => x.EqSerie,
                        principalTable: "equipment",
                        principalColumn: "EqSerie",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_out_materials_MatCode",
                        column: x => x.MatCode,
                        principalTable: "materials",
                        principalColumn: "MatCode");
                    table.ForeignKey(
                        name: "FK_stock_out_munition_MntCode",
                        column: x => x.MntCode,
                        principalTable: "munition",
                        principalColumn: "MntCode");
                    table.ForeignKey(
                        name: "FK_stock_out_station_Scode",
                        column: x => x.Scode,
                        principalTable: "station",
                        principalColumn: "Scode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_out_vehicle_VhVin",
                        column: x => x.VhVin,
                        principalTable: "vehicle",
                        principalColumn: "VhVin",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_stock_out_weapon_WpSerie",
                        column: x => x.WpSerie,
                        principalTable: "weapon",
                        principalColumn: "WpSerie",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_health_status",
                columns: table => new
                {
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Allergy = table.Column<bool>(type: "bit", nullable: false),
                    AllergyList = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    MedPurpose = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    DocCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_health_status", x => x.EmpCode);
                    table.ForeignKey(
                        name: "FK_employee_health_status_employee_doctor_info_DocCode",
                        column: x => x.DocCode,
                        principalTable: "employee_doctor_info",
                        principalColumn: "DocCode");
                    table.ForeignKey(
                        name: "FK_employee_health_status_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_onboarding",
                columns: table => new
                {
                    EmpRntCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpOnbDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpSalCode = table.Column<int>(type: "int", nullable: false),
                    EmpOnbComment = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_onboarding", x => x.EmpRntCode);
                    table.ForeignKey(
                        name: "FK_employee_onboarding_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_onboarding_employee_salary_EmpSalCode",
                        column: x => x.EmpSalCode,
                        principalTable: "employee_salary",
                        principalColumn: "EmpSalCode",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "employee_promotion",
                columns: table => new
                {
                    EmpPromCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    FunctCode = table.Column<int>(type: "int", nullable: false),
                    EmpSalCode = table.Column<int>(type: "int", nullable: false),
                    EmpPromSdate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpPromComment = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_promotion", x => x.EmpPromCode);
                    table.ForeignKey(
                        name: "FK_employee_promotion_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_promotion_employee_salary_EmpSalCode",
                        column: x => x.EmpSalCode,
                        principalTable: "employee_salary",
                        principalColumn: "EmpSalCode",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_employee_promotion_function_FunctCode",
                        column: x => x.FunctCode,
                        principalTable: "function",
                        principalColumn: "FuncCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_loan_balance",
                columns: table => new
                {
                    EmpLnBalCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpLnCode = table.Column<int>(type: "int", nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    AccrPmnt = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PrvBal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ActualBal = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_loan_balance", x => x.EmpLnBalCode);
                    table.ForeignKey(
                        name: "FK_employee_loan_balance_employee_loan_EmpLnCode",
                        column: x => x.EmpLnCode,
                        principalTable: "employee_loan",
                        principalColumn: "EmpLnCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_worktime",
                columns: table => new
                {
                    EktCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    EmpSchedCode = table.Column<int>(type: "int", nullable: false),
                    EmpFullname = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    EmpId = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    EmpStation = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    EktPeriodStart = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EktPeriodEnd = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EktWorkdays = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    WortimeName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    EktRegtime = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_worktime", x => x.EktCode);
                    table.ForeignKey(
                        name: "FK_employee_worktime_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_employee_worktime_employee_schedule_EmpSchedCode",
                        column: x => x.EmpSchedCode,
                        principalTable: "employee_schedule",
                        principalColumn: "EmpSchedCode",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "status_sum",
                columns: table => new
                {
                    SmCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SlCode = table.Column<int>(type: "int", nullable: false),
                    SmDescription = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    SmCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SmCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    SmDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SmInitial = table.Column<int>(type: "int", nullable: false),
                    SmIn = table.Column<int>(type: "int", nullable: false),
                    SmOut = table.Column<int>(type: "int", nullable: false),
                    SmBalance = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_status_sum", x => x.SmCode);
                    table.ForeignKey(
                        name: "FK_status_sum_status_log_SlCode",
                        column: x => x.SlCode,
                        principalTable: "status_log",
                        principalColumn: "SlCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "assignment_log",
                columns: table => new
                {
                    AlCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StoCode = table.Column<int>(type: "int", nullable: false),
                    AlDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    Scode = table.Column<string>(type: "nvarchar(6)", nullable: false),
                    ConsType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ConsName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    AlCategory = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    AlDescription = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    AlReason = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    AlSerie = table.Column<string>(type: "nvarchar(22)", maxLength: 22, nullable: false),
                    AssQty = table.Column<int>(type: "int", nullable: false),
                    AlActualStock = table.Column<int>(type: "int", nullable: false),
                    AlCondition = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    AlStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    AlComment = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_assignment_log", x => x.AlCode);
                    table.ForeignKey(
                        name: "FK_assignment_log_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_assignment_log_station_Scode",
                        column: x => x.Scode,
                        principalTable: "station",
                        principalColumn: "Scode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_assignment_log_stock_out_StoCode",
                        column: x => x.StoCode,
                        principalTable: "stock_out",
                        principalColumn: "StoCode",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "applicant",
                columns: table => new
                {
                    ApCode = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    ApFirstname = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    ApLastname = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ApHeight = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    ApWeight = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    ApTraining = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ApfCode = table.Column<int>(type: "int", nullable: true),
                    ApplicationStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    StatusComment = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    AddressCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_applicant", x => x.ApCode);
                    table.ForeignKey(
                        name: "FK_applicant_address_AddressCode",
                        column: x => x.AddressCode,
                        principalTable: "address",
                        principalColumn: "AddressCode");
                    table.ForeignKey(
                        name: "FK_applicant_branch_BranchId",
                        column: x => x.BranchId,
                        principalTable: "branch",
                        principalColumn: "BranchId");
                });

            migrationBuilder.CreateTable(
                name: "applicant_evaluation",
                columns: table => new
                {
                    ApCode = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    WrittenScore = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    PhysicalTest = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    HealthStatus = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    TestStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ApplicantStatus = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_applicant_evaluation", x => x.ApCode);
                    table.ForeignKey(
                        name: "FK_applicant_evaluation_applicant_ApCode",
                        column: x => x.ApCode,
                        principalTable: "applicant",
                        principalColumn: "ApCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "applicant_file",
                columns: table => new
                {
                    ApfCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ApfDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ApfFile = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    ApCode = table.Column<string>(type: "nvarchar(6)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_applicant_file", x => x.ApfCode);
                    table.ForeignKey(
                        name: "FK_applicant_file_applicant_ApCode",
                        column: x => x.ApCode,
                        principalTable: "applicant",
                        principalColumn: "ApCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "reference_link",
                columns: table => new
                {
                    ReferenceCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    ApCode = table.Column<string>(type: "nvarchar(6)", nullable: false),
                    TrefCode = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reference_link", x => x.ReferenceCode);
                    table.ForeignKey(
                        name: "FK_reference_link_applicant_ApCode",
                        column: x => x.ApCode,
                        principalTable: "applicant",
                        principalColumn: "ApCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_reference_link_employee_pi_EmpCode",
                        column: x => x.EmpCode,
                        principalTable: "employee_pi",
                        principalColumn: "EmpCode",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_reference_link_third_reference_TrefCode",
                        column: x => x.TrefCode,
                        principalTable: "third_reference",
                        principalColumn: "TrefCode");
                });

            migrationBuilder.CreateIndex(
                name: "IX_applicant_AddressCode",
                table: "applicant",
                column: "AddressCode");

            migrationBuilder.CreateIndex(
                name: "IX_applicant_ApfCode",
                table: "applicant",
                column: "ApfCode");

            migrationBuilder.CreateIndex(
                name: "IX_applicant_BranchId",
                table: "applicant",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_applicant_file_ApCode",
                table: "applicant_file",
                column: "ApCode");

            migrationBuilder.CreateIndex(
                name: "IX_assignment_log_EmpCode",
                table: "assignment_log",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_assignment_log_Scode",
                table: "assignment_log",
                column: "Scode");

            migrationBuilder.CreateIndex(
                name: "IX_assignment_log_StoCode",
                table: "assignment_log",
                column: "StoCode");

            migrationBuilder.CreateIndex(
                name: "IX_benefit_BranchId",
                table: "benefit",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_deductible_BranchId",
                table: "deductible",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_department_BranchId",
                table: "department",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_employee_assignment_EmpCode",
                table: "employee_assignment",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_assignment_StationCode",
                table: "employee_assignment",
                column: "StationCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_benefit_BenefitCode",
                table: "employee_benefit",
                column: "BenefitCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_deductible_DeductCode",
                table: "employee_deductible",
                column: "DeductCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_dependent_EmpCode",
                table: "employee_dependent",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_doctor_info_AddressCode",
                table: "employee_doctor_info",
                column: "AddressCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_doctor_info_EmpCode",
                table: "employee_doctor_info",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_experiences_EmpCode",
                table: "employee_experiences",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_health_status_DocCode",
                table: "employee_health_status",
                column: "DocCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_leave_EmpCode",
                table: "employee_leave",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_leave_LeaveCode",
                table: "employee_leave",
                column: "LeaveCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_loan_EmpCode",
                table: "employee_loan",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_loan_SlCode",
                table: "employee_loan",
                column: "SlCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_loan_balance_EmpLnCode",
                table: "employee_loan_balance",
                column: "EmpLnCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_offboarding_EmpCode",
                table: "employee_offboarding",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_onboarding_EmpCode",
                table: "employee_onboarding",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_onboarding_EmpSalCode",
                table: "employee_onboarding",
                column: "EmpSalCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_payroll_EmpCode",
                table: "employee_payroll",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_pi_AddressCode",
                table: "employee_pi",
                column: "AddressCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_pi_BranchId",
                table: "employee_pi",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_employee_promotion_EmpCode",
                table: "employee_promotion",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_promotion_EmpSalCode",
                table: "employee_promotion",
                column: "EmpSalCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_promotion_FunctCode",
                table: "employee_promotion",
                column: "FunctCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_qualifications_EmpCode",
                table: "employee_qualifications",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_salary_EmpCode",
                table: "employee_salary",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_sanction_EmpCode",
                table: "employee_sanction",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_sanction_SancCode",
                table: "employee_sanction",
                column: "SancCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_schedule_EmpCode",
                table: "employee_schedule",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_schedule_SchedName",
                table: "employee_schedule",
                column: "SchedName");

            migrationBuilder.CreateIndex(
                name: "IX_employee_worktime_EmpCode",
                table: "employee_worktime",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_employee_worktime_EmpSchedCode",
                table: "employee_worktime",
                column: "EmpSchedCode");

            migrationBuilder.CreateIndex(
                name: "IX_equipment_BranchId",
                table: "equipment",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_formula_DeductCode",
                table: "formula",
                column: "DeductCode");

            migrationBuilder.CreateIndex(
                name: "IX_leaves_BranchId",
                table: "leaves",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_materials_BranchId",
                table: "materials",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_munition_BranchId",
                table: "munition",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_overtime_BranchId",
                table: "overtime",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_payroll_BranchId",
                table: "payroll",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_reference_link_ApCode",
                table: "reference_link",
                column: "ApCode");

            migrationBuilder.CreateIndex(
                name: "IX_reference_link_EmpCode",
                table: "reference_link",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_reference_link_TrefCode",
                table: "reference_link",
                column: "TrefCode");

            migrationBuilder.CreateIndex(
                name: "IX_salary_loan_BranchId",
                table: "salary_loan",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_sanction_BranchId",
                table: "sanction",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_schedule_BranchId",
                table: "schedule",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_station_BranchId",
                table: "station",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_station_SaddressCode",
                table: "station",
                column: "SaddressCode");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_BranchId",
                table: "status_log",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_EqSerie",
                table: "status_log",
                column: "EqSerie");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_MatCode",
                table: "status_log",
                column: "MatCode");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_MntCode",
                table: "status_log",
                column: "MntCode");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_VhVin",
                table: "status_log",
                column: "VhVin");

            migrationBuilder.CreateIndex(
                name: "IX_status_log_WpSerie",
                table: "status_log",
                column: "WpSerie");

            migrationBuilder.CreateIndex(
                name: "IX_status_sum_SlCode",
                table: "status_sum",
                column: "SlCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_BranchId",
                table: "stock_entry",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_EqSerie",
                table: "stock_entry",
                column: "EqSerie");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_MatCode",
                table: "stock_entry",
                column: "MatCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_MntCode",
                table: "stock_entry",
                column: "MntCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_VhVin",
                table: "stock_entry",
                column: "VhVin");

            migrationBuilder.CreateIndex(
                name: "IX_stock_entry_WpSerie",
                table: "stock_entry",
                column: "WpSerie");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_BranchId",
                table: "stock_log",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_EqSerie",
                table: "stock_log",
                column: "EqSerie");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_MatCode",
                table: "stock_log",
                column: "MatCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_MntCode",
                table: "stock_log",
                column: "MntCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_VhVin",
                table: "stock_log",
                column: "VhVin");

            migrationBuilder.CreateIndex(
                name: "IX_stock_log_WpSerie",
                table: "stock_log",
                column: "WpSerie");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_BranchId",
                table: "stock_out",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_EmpCode",
                table: "stock_out",
                column: "EmpCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_EqSerie",
                table: "stock_out",
                column: "EqSerie");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_MatCode",
                table: "stock_out",
                column: "MatCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_MntCode",
                table: "stock_out",
                column: "MntCode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_Scode",
                table: "stock_out",
                column: "Scode");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_VhVin",
                table: "stock_out",
                column: "VhVin");

            migrationBuilder.CreateIndex(
                name: "IX_stock_out_WpSerie",
                table: "stock_out",
                column: "WpSerie");

            migrationBuilder.CreateIndex(
                name: "IX_third_reference_AddressCode",
                table: "third_reference",
                column: "AddressCode");

            migrationBuilder.CreateIndex(
                name: "IX_user_db_CodeInvint",
                table: "user_db",
                column: "CodeInvint",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_user_invitation_BranchId",
                table: "user_invitation",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_vehicle_BranchId",
                table: "vehicle",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_weapon_BranchId",
                table: "weapon",
                column: "BranchId");

            migrationBuilder.AddForeignKey(
                name: "FK_applicant_applicant_file_ApfCode",
                table: "applicant",
                column: "ApfCode",
                principalTable: "applicant_file",
                principalColumn: "ApfCode");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_applicant_address_AddressCode",
                table: "applicant");

            migrationBuilder.DropForeignKey(
                name: "FK_applicant_applicant_file_ApfCode",
                table: "applicant");

            migrationBuilder.DropTable(
                name: "applicant_evaluation");

            migrationBuilder.DropTable(
                name: "assignment_log");

            migrationBuilder.DropTable(
                name: "department");

            migrationBuilder.DropTable(
                name: "employee_assignment");

            migrationBuilder.DropTable(
                name: "employee_benefit");

            migrationBuilder.DropTable(
                name: "employee_contact_urgence");

            migrationBuilder.DropTable(
                name: "employee_deductible");

            migrationBuilder.DropTable(
                name: "employee_dependent");

            migrationBuilder.DropTable(
                name: "employee_experiences");

            migrationBuilder.DropTable(
                name: "employee_health_status");

            migrationBuilder.DropTable(
                name: "employee_leave");

            migrationBuilder.DropTable(
                name: "employee_leave_bal");

            migrationBuilder.DropTable(
                name: "employee_loan_balance");

            migrationBuilder.DropTable(
                name: "employee_offboarding");

            migrationBuilder.DropTable(
                name: "employee_onboarding");

            migrationBuilder.DropTable(
                name: "employee_payroll");

            migrationBuilder.DropTable(
                name: "employee_promotion");

            migrationBuilder.DropTable(
                name: "employee_qualifications");

            migrationBuilder.DropTable(
                name: "employee_sanction");

            migrationBuilder.DropTable(
                name: "employee_worktime");

            migrationBuilder.DropTable(
                name: "formula");

            migrationBuilder.DropTable(
                name: "overtime");

            migrationBuilder.DropTable(
                name: "password_reset_tokens");

            migrationBuilder.DropTable(
                name: "reference_link");

            migrationBuilder.DropTable(
                name: "status_sum");

            migrationBuilder.DropTable(
                name: "stock_entry");

            migrationBuilder.DropTable(
                name: "stock_log");

            migrationBuilder.DropTable(
                name: "user_db");

            migrationBuilder.DropTable(
                name: "stock_out");

            migrationBuilder.DropTable(
                name: "benefit");

            migrationBuilder.DropTable(
                name: "employee_doctor_info");

            migrationBuilder.DropTable(
                name: "leaves");

            migrationBuilder.DropTable(
                name: "employee_loan");

            migrationBuilder.DropTable(
                name: "payroll");

            migrationBuilder.DropTable(
                name: "employee_salary");

            migrationBuilder.DropTable(
                name: "function");

            migrationBuilder.DropTable(
                name: "sanction");

            migrationBuilder.DropTable(
                name: "employee_schedule");

            migrationBuilder.DropTable(
                name: "deductible");

            migrationBuilder.DropTable(
                name: "third_reference");

            migrationBuilder.DropTable(
                name: "status_log");

            migrationBuilder.DropTable(
                name: "user_invitation");

            migrationBuilder.DropTable(
                name: "station");

            migrationBuilder.DropTable(
                name: "salary_loan");

            migrationBuilder.DropTable(
                name: "employee_pi");

            migrationBuilder.DropTable(
                name: "schedule");

            migrationBuilder.DropTable(
                name: "equipment");

            migrationBuilder.DropTable(
                name: "materials");

            migrationBuilder.DropTable(
                name: "munition");

            migrationBuilder.DropTable(
                name: "vehicle");

            migrationBuilder.DropTable(
                name: "weapon");

            migrationBuilder.DropTable(
                name: "address");

            migrationBuilder.DropTable(
                name: "applicant_file");

            migrationBuilder.DropTable(
                name: "applicant");

            migrationBuilder.DropTable(
                name: "branch");
        }
    }
}
