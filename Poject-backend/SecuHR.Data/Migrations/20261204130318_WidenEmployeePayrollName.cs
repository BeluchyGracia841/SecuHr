using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SecuHR.Data.Migrations
{
    /// <inheritdoc />
    public partial class WidenEmployeePayrollName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "EmpyrName",
                table: "employee_payroll",
                type: "nvarchar(102)",
                maxLength: 102,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "EmpyrName",
                table: "employee_payroll",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(102)",
                oldMaxLength: 102);
        }
    }
}
