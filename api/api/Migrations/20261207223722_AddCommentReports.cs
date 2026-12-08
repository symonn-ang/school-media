using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class AddCommentReports : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "PostID",
                table: "Reports",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<int>(
                name: "CommentID",
                table: "Reports",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Reports_CommentID",
                table: "Reports",
                column: "CommentID");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Reports_ExactlyOneTarget",
                table: "Reports",
                sql: "(CASE WHEN [PostID] IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN [CommentID] IS NOT NULL THEN 1 ELSE 0 END) = 1");

            migrationBuilder.AddForeignKey(
                name: "FK_Reports_Comments_CommentID",
                table: "Reports",
                column: "CommentID",
                principalTable: "Comments",
                principalColumn: "CommentID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Reports_Comments_CommentID",
                table: "Reports");

            migrationBuilder.DropIndex(
                name: "IX_Reports_CommentID",
                table: "Reports");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Reports_ExactlyOneTarget",
                table: "Reports");

            migrationBuilder.DropColumn(
                name: "CommentID",
                table: "Reports");

            migrationBuilder.AlterColumn<int>(
                name: "PostID",
                table: "Reports",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);
        }
    }
}
