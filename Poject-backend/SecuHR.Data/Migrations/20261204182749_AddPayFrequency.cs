using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SecuHR.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPayFrequency : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // "Mensuel", not "": every row that exists was paid once a month,
            // and that is the value the code reads an empty one as anyway.
            migrationBuilder.AddColumn<string>(
                name: "PyrFrequency",
                table: "payroll",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "Mensuel");

            migrationBuilder.AddColumn<string>(
                name: "EmpSalFrequency",
                table: "employee_salary",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "Mensuel");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PyrFrequency",
                table: "payroll");

            migrationBuilder.DropColumn(
                name: "EmpSalFrequency",
                table: "employee_salary");
        }
    }
}
