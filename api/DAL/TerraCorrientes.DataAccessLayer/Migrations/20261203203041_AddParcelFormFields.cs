using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TerraCorrientes.DataAccessLayer.Migrations
{
    /// <inheritdoc />
    public partial class AddParcelFormFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AccessType",
                table: "Parcels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "AnalysisReason",
                table: "Parcels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "CurrentUse",
                table: "Parcels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "Department",
                table: "Parcels",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<int[]>(
                name: "ExistingInfrastructure",
                table: "Parcels",
                type: "integer[]",
                nullable: false,
                defaultValue: new int[0]);

            migrationBuilder.AddColumn<int>(
                name: "FloodHistory",
                table: "Parcels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "NearbyReference",
                table: "Parcels",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "Parcels",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "Parcels",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int[]>(
                name: "WaterSources",
                table: "Parcels",
                type: "integer[]",
                nullable: false,
                defaultValue: new int[0]);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AccessType",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "AnalysisReason",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "CurrentUse",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "Department",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "ExistingInfrastructure",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "FloodHistory",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "NearbyReference",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "Parcels");

            migrationBuilder.DropColumn(
                name: "WaterSources",
                table: "Parcels");
        }
    }
}
