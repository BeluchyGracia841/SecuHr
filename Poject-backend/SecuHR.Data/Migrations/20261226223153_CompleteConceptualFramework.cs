using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SecuHR.Data.Migrations
{
    /// <inheritdoc />
    public partial class CompleteConceptualFramework : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Attempts",
                table: "password_reset_tokens",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "Reopened",
                table: "employee_worktime",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "EmpyrTbenefit",
                table: "employee_payroll",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "EmpyrTdeductible",
                table: "employee_payroll",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "EmpyrTovertime",
                table: "employee_payroll",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "EmpyrTsanc",
                table: "employee_payroll",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "EmpyrTsloan",
                table: "employee_payroll",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "PyCode",
                table: "employee_loan_balance",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: true);

            migrationBuilder.AddColumn<byte[]>(
                name: "Content",
                table: "backup_record",
                type: "varbinary(max)",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "PerformedBy",
                table: "audit_log",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(8)",
                oldMaxLength: 8);

            migrationBuilder.AddColumn<string>(
                name: "Browser",
                table: "audit_log",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperatingSystem",
                table: "audit_log",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "employee_payroll_line",
                columns: table => new
                {
                    LineCode = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PyCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    EmpCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Kind = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    Reference = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Label = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_payroll_line", x => x.LineCode);
                    table.ForeignKey(
                        name: "FK_employee_payroll_line_employee_payroll_PyCode_EmpCode",
                        columns: x => new { x.PyCode, x.EmpCode },
                        principalTable: "employee_payroll",
                        principalColumns: new[] { "PyCode", "EmpCode" },
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "employee_worktime_overtime",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EktCode = table.Column<int>(type: "int", nullable: false),
                    OtAbrev = table.Column<string>(type: "nvarchar(3)", maxLength: 3, nullable: false),
                    Hours = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_employee_worktime_overtime", x => x.Id);
                    table.ForeignKey(
                        name: "FK_employee_worktime_overtime_employee_worktime_EktCode",
                        column: x => x.EktCode,
                        principalTable: "employee_worktime",
                        principalColumn: "EktCode",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "stored_document",
                columns: table => new
                {
                    DocId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DocName = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    DocExtension = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    ContentType = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SizeBytes = table.Column<long>(type: "bigint", nullable: false),
                    Content = table.Column<byte[]>(type: "varbinary(max)", nullable: false),
                    UploadedBy = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    BranchId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_stored_document", x => x.DocId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_employee_payroll_line_PyCode_EmpCode",
                table: "employee_payroll_line",
                columns: new[] { "PyCode", "EmpCode" });

            migrationBuilder.CreateIndex(
                name: "IX_employee_worktime_overtime_EktCode",
                table: "employee_worktime_overtime",
                column: "EktCode");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "employee_payroll_line");

            migrationBuilder.DropTable(
                name: "employee_worktime_overtime");

            migrationBuilder.DropTable(
                name: "stored_document");

            migrationBuilder.DropColumn(
                name: "Attempts",
                table: "password_reset_tokens");

            migrationBuilder.DropColumn(
                name: "Reopened",
                table: "employee_worktime");

            migrationBuilder.DropColumn(
                name: "EmpyrTbenefit",
                table: "employee_payroll");

            migrationBuilder.DropColumn(
                name: "EmpyrTdeductible",
                table: "employee_payroll");

            migrationBuilder.DropColumn(
                name: "EmpyrTovertime",
                table: "employee_payroll");

            migrationBuilder.DropColumn(
                name: "EmpyrTsanc",
                table: "employee_payroll");

            migrationBuilder.DropColumn(
                name: "EmpyrTsloan",
                table: "employee_payroll");

            migrationBuilder.DropColumn(
                name: "PyCode",
                table: "employee_loan_balance");

            migrationBuilder.DropColumn(
                name: "Content",
                table: "backup_record");

            migrationBuilder.DropColumn(
                name: "Browser",
                table: "audit_log");

            migrationBuilder.DropColumn(
                name: "OperatingSystem",
                table: "audit_log");

            migrationBuilder.AlterColumn<string>(
                name: "PerformedBy",
                table: "audit_log",
                type: "nvarchar(8)",
                maxLength: 8,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);
        }
    }
}
