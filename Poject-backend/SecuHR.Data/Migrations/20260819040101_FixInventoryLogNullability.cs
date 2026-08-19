using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SecuHR.Data.Migrations
{
    /// <inheritdoc />
    public partial class FixInventoryLogNullability : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_assignment_log_employee_pi_EmpCode",
                table: "assignment_log");

            migrationBuilder.DropForeignKey(
                name: "FK_assignment_log_station_Scode",
                table: "assignment_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_equipment_EqSerie",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_vehicle_VhVin",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_weapon_WpSerie",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_equipment_EqSerie",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_vehicle_VhVin",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_weapon_WpSerie",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_equipment_EqSerie",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_vehicle_VhVin",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_weapon_WpSerie",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_employee_pi_EmpCode",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_equipment_EqSerie",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_station_Scode",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_vehicle_VhVin",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_weapon_WpSerie",
                table: "stock_out");

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_out",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_out",
                type: "nvarchar(17)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(17)");

            migrationBuilder.AlterColumn<string>(
                name: "StoSerie",
                table: "stock_out",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22);

            migrationBuilder.AlterColumn<string>(
                name: "StoComment",
                table: "stock_out",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "Scode",
                table: "stock_out",
                type: "nvarchar(6)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(6)");

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_out",
                type: "nvarchar(22)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)");

            migrationBuilder.AlterColumn<string>(
                name: "EmpCode",
                table: "stock_out",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "ConsType",
                table: "stock_out",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "ConsName",
                table: "stock_out",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_log",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_log",
                type: "nvarchar(17)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(17)");

            migrationBuilder.AlterColumn<string>(
                name: "StkOutCategorie",
                table: "stock_log",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_log",
                type: "nvarchar(22)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)");

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_entry",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_entry",
                type: "nvarchar(17)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(17)");

            migrationBuilder.AlterColumn<string>(
                name: "SteSerie",
                table: "stock_entry",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_entry",
                type: "nvarchar(22)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)");

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "status_log",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "status_log",
                type: "nvarchar(17)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(17)");

            migrationBuilder.AlterColumn<string>(
                name: "SlSerie",
                table: "status_log",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22);

            migrationBuilder.AlterColumn<string>(
                name: "SlComment",
                table: "status_log",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "status_log",
                type: "nvarchar(22)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)");

            migrationBuilder.AlterColumn<string>(
                name: "Scode",
                table: "assignment_log",
                type: "nvarchar(6)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(6)");

            migrationBuilder.AlterColumn<string>(
                name: "EmpCode",
                table: "assignment_log",
                type: "nvarchar(20)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)");

            migrationBuilder.AlterColumn<string>(
                name: "ConsType",
                table: "assignment_log",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "ConsName",
                table: "assignment_log",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60);

            migrationBuilder.AlterColumn<string>(
                name: "AlSerie",
                table: "assignment_log",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22);

            migrationBuilder.AlterColumn<string>(
                name: "AlComment",
                table: "assignment_log",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AddForeignKey(
                name: "FK_assignment_log_employee_pi_EmpCode",
                table: "assignment_log",
                column: "EmpCode",
                principalTable: "employee_pi",
                principalColumn: "EmpCode");

            migrationBuilder.AddForeignKey(
                name: "FK_assignment_log_station_Scode",
                table: "assignment_log",
                column: "Scode",
                principalTable: "station",
                principalColumn: "Scode");

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_equipment_EqSerie",
                table: "status_log",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_vehicle_VhVin",
                table: "status_log",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin");

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_weapon_WpSerie",
                table: "status_log",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_equipment_EqSerie",
                table: "stock_entry",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_vehicle_VhVin",
                table: "stock_entry",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_weapon_WpSerie",
                table: "stock_entry",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_equipment_EqSerie",
                table: "stock_log",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_vehicle_VhVin",
                table: "stock_log",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_weapon_WpSerie",
                table: "stock_log",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_employee_pi_EmpCode",
                table: "stock_out",
                column: "EmpCode",
                principalTable: "employee_pi",
                principalColumn: "EmpCode");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_equipment_EqSerie",
                table: "stock_out",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_station_Scode",
                table: "stock_out",
                column: "Scode",
                principalTable: "station",
                principalColumn: "Scode");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_vehicle_VhVin",
                table: "stock_out",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin");

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_weapon_WpSerie",
                table: "stock_out",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_assignment_log_employee_pi_EmpCode",
                table: "assignment_log");

            migrationBuilder.DropForeignKey(
                name: "FK_assignment_log_station_Scode",
                table: "assignment_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_equipment_EqSerie",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_vehicle_VhVin",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_status_log_weapon_WpSerie",
                table: "status_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_equipment_EqSerie",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_vehicle_VhVin",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_entry_weapon_WpSerie",
                table: "stock_entry");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_equipment_EqSerie",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_vehicle_VhVin",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_log_weapon_WpSerie",
                table: "stock_log");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_employee_pi_EmpCode",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_equipment_EqSerie",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_station_Scode",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_vehicle_VhVin",
                table: "stock_out");

            migrationBuilder.DropForeignKey(
                name: "FK_stock_out_weapon_WpSerie",
                table: "stock_out");

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_out",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_out",
                type: "nvarchar(17)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(17)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "StoSerie",
                table: "stock_out",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "StoComment",
                table: "stock_out",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Scode",
                table: "stock_out",
                type: "nvarchar(6)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(6)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_out",
                type: "nvarchar(22)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EmpCode",
                table: "stock_out",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ConsType",
                table: "stock_out",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ConsName",
                table: "stock_out",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_log",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_log",
                type: "nvarchar(17)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(17)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "StkOutCategorie",
                table: "stock_log",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_log",
                type: "nvarchar(22)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "stock_entry",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "stock_entry",
                type: "nvarchar(17)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(17)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SteSerie",
                table: "stock_entry",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "stock_entry",
                type: "nvarchar(22)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "WpSerie",
                table: "status_log",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "VhVin",
                table: "status_log",
                type: "nvarchar(17)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(17)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SlSerie",
                table: "status_log",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SlComment",
                table: "status_log",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EqSerie",
                table: "status_log",
                type: "nvarchar(22)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Scode",
                table: "assignment_log",
                type: "nvarchar(6)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(6)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EmpCode",
                table: "assignment_log",
                type: "nvarchar(20)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ConsType",
                table: "assignment_log",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ConsName",
                table: "assignment_log",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(60)",
                oldMaxLength: 60,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AlSerie",
                table: "assignment_log",
                type: "nvarchar(22)",
                maxLength: 22,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(22)",
                oldMaxLength: 22,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AlComment",
                table: "assignment_log",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_assignment_log_employee_pi_EmpCode",
                table: "assignment_log",
                column: "EmpCode",
                principalTable: "employee_pi",
                principalColumn: "EmpCode",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_assignment_log_station_Scode",
                table: "assignment_log",
                column: "Scode",
                principalTable: "station",
                principalColumn: "Scode",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_equipment_EqSerie",
                table: "status_log",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_vehicle_VhVin",
                table: "status_log",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_status_log_weapon_WpSerie",
                table: "status_log",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_equipment_EqSerie",
                table: "stock_entry",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_vehicle_VhVin",
                table: "stock_entry",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_entry_weapon_WpSerie",
                table: "stock_entry",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_equipment_EqSerie",
                table: "stock_log",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_vehicle_VhVin",
                table: "stock_log",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_log_weapon_WpSerie",
                table: "stock_log",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_employee_pi_EmpCode",
                table: "stock_out",
                column: "EmpCode",
                principalTable: "employee_pi",
                principalColumn: "EmpCode",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_equipment_EqSerie",
                table: "stock_out",
                column: "EqSerie",
                principalTable: "equipment",
                principalColumn: "EqSerie",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_station_Scode",
                table: "stock_out",
                column: "Scode",
                principalTable: "station",
                principalColumn: "Scode",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_vehicle_VhVin",
                table: "stock_out",
                column: "VhVin",
                principalTable: "vehicle",
                principalColumn: "VhVin",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_stock_out_weapon_WpSerie",
                table: "stock_out",
                column: "WpSerie",
                principalTable: "weapon",
                principalColumn: "WpSerie",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
