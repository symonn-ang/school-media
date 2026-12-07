using api.Models;
using Microsoft.EntityFrameworkCore;

namespace api.Data
{
    public class SocContext : DbContext
    {
        public SocContext(DbContextOptions<SocContext> options) : base(options) { }
        public DbSet<Role> Roles { get; set; } = null!;
        public DbSet<User> Users { get; set; } = null!;
        public DbSet<AcademicProgram> AcademicPrograms { get; set; } = null!;
        public DbSet<Post> Posts { get; set; } = null!;
        public DbSet<Comment> Comments { get; set; } = null!;
        public DbSet<Like> Likes { get; set; } = null!;
        public DbSet<CommentLike> CommentLikes { get; set; } = null!;
        public DbSet<Follow> Follows { get; set; } = null!;
        public DbSet<Notification> Notifications { get; set; } = null!;
        public DbSet<Report> Reports { get; set; } = null!;
        public DbSet<AuditLog> AuditLogs { get; set; } = null!;
        public DbSet<SchoolEvent> SchoolEvents { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Indexes
            modelBuilder.Entity<Role>()
                .HasIndex(r => r.RoleName)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<AcademicProgram>()
                .HasIndex(p => p.ProgramName)
                .IsUnique();

            modelBuilder.Entity<Like>()
                .HasIndex(l => new { l.UserID, l.PostID })
                .IsUnique();

            modelBuilder.Entity<CommentLike>()
                .HasIndex(cl => new { cl.UserID, cl.CommentID })
                .IsUnique();

            modelBuilder.Entity<Follow>()
                .HasIndex(f => new { f.FollowerID, f.FollowingID })
                .IsUnique();

            // Check Constraints
            // Posts: must contain text or an image
            modelBuilder.Entity<Post>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Posts_ContentOrImage",
                    "[Content] IS NOT NULL OR [ImageURL] IS NOT NULL"
                ));

            // Follows: users cannot follow themselves
            modelBuilder.Entity<Follow>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Follows_NoSelfFollow",
                    "[FollowerID] <> [FollowingID]"
                ));

            // Users: valid account statuses
            modelBuilder.Entity<User>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Users_AccountStatus",
                    "[AccountStatus] IN ('Pending', 'Approved', 'Rejected', 'Suspended')"
                ));

            // Reports: valid report statuses
            modelBuilder.Entity<Report>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Reports_Status",
                    "[Status] IN ('Pending', 'Resolved', 'Rejected')"
                ));

            // Notifications: valid notification types
            modelBuilder.Entity<Notification>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Notifications_Type",
                    "[NotificationType] IN ('PostLiked', 'Commented', 'CommentLiked', 'Followed')"
                ));

            // School Events: valid event types
            modelBuilder.Entity<SchoolEvent>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_SchoolEvents_EventType",
                    "[EventType] IN ('Academic', 'SchoolEvent', 'Announcement')"
                ));

            // defaults
            // Users
            modelBuilder.Entity<User>()
                .Property(u => u.AccountStatus)
                .HasDefaultValue("Pending");

            modelBuilder.Entity<User>()
                .Property(u => u.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // Posts
            modelBuilder.Entity<Post>()
                .Property(p => p.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            modelBuilder.Entity<Post>()
                .Property(p => p.LikeCount)
                .HasDefaultValue(0);

            modelBuilder.Entity<Post>()
                .Property(p => p.CommentCount)
                .HasDefaultValue(0);

            // Comments
            modelBuilder.Entity<Comment>()
                .Property(c => c.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            modelBuilder.Entity<Comment>()
                .Property(c => c.LikeCount)
                .HasDefaultValue(0);

            // Likes
            modelBuilder.Entity<Like>()
                .Property(l => l.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // Comment Likes
            modelBuilder.Entity<CommentLike>()
                .Property(cl => cl.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // Follows
            modelBuilder.Entity<Follow>()
                .Property(f => f.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // Notifications
            modelBuilder.Entity<Notification>()
                .Property(n => n.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            modelBuilder.Entity<Notification>()
                .Property(n => n.IsRead)
                .HasDefaultValue(false);

            // Reports
            modelBuilder.Entity<Report>()
                .Property(r => r.Status)
                .HasDefaultValue("Pending");

            modelBuilder.Entity<Report>()
                .Property(r => r.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // Audit Logs
            modelBuilder.Entity<AuditLog>()
                .Property(a => a.CreatedAt)
                .HasDefaultValueSql("GETDATE()");

            // School Events
            modelBuilder.Entity<SchoolEvent>()
                .Property(e => e.CreatedAt)
                .HasDefaultValueSql("GETDATE()");


            // Relationships

            // Role -> Users (One-to-Many)
            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleID)
                .OnDelete(DeleteBehavior.NoAction);

            // AcademicProgram -> Users (One-to-Many, Optional)
            modelBuilder.Entity<User>()
                .HasOne(u => u.PreferredProgram)
                .WithMany(p => p.Users)
                .HasForeignKey(u => u.PreferredProgramID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Posts (One-to-Many)
            modelBuilder.Entity<Post>()
                .HasOne(p => p.User)
                .WithMany(u => u.Posts)
                .HasForeignKey(p => p.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Comments (One-to-Many)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.User)
                .WithMany(u => u.Comments)
                .HasForeignKey(c => c.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            // Post -> Comments (One-to-Many)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.Post)
                .WithMany(p => p.Comments)
                .HasForeignKey(c => c.PostID)
                .OnDelete(DeleteBehavior.NoAction);

            // Post -> Likes (One-to-Many)
            modelBuilder.Entity<Like>()
                .HasOne(l => l.Post)
                .WithMany(p => p.Likes)
                .HasForeignKey(l => l.PostID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Likes (One-to-Many)
            modelBuilder.Entity<Like>()
                .HasOne(l => l.User)
                .WithMany()
                .HasForeignKey(l => l.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            // Comment -> CommentLikes (One-to-Many)
            modelBuilder.Entity<CommentLike>()
                .HasOne(cl => cl.Comment)
                .WithMany(c => c.CommentLikes)
                .HasForeignKey(cl => cl.CommentID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> CommentLikes (One-to-Many)
            modelBuilder.Entity<CommentLike>()
                .HasOne(cl => cl.User)
                .WithMany()
                .HasForeignKey(cl => cl.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Follows (Follower relationship)
            modelBuilder.Entity<Follow>()
                .HasOne(f => f.Follower)
                .WithMany()
                .HasForeignKey(f => f.FollowerID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Follows (Following relationship)
            modelBuilder.Entity<Follow>()
                .HasOne(f => f.Following)
                .WithMany()
                .HasForeignKey(f => f.FollowingID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Notifications (Recipient relationship)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Recipient)
                .WithMany()
                .HasForeignKey(n => n.RecipientID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Notifications (Actor relationship)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Actor)
                .WithMany()
                .HasForeignKey(n => n.ActorID)
                .OnDelete(DeleteBehavior.NoAction);

            // Post -> Notifications (Optional)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Post)
                .WithMany()
                .HasForeignKey(n => n.PostID)
                .OnDelete(DeleteBehavior.NoAction);

            // Comment -> Notifications (Optional)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Comment)
                .WithMany()
                .HasForeignKey(n => n.CommentID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Reports (Reporter relationship)
            modelBuilder.Entity<Report>()
                .HasOne(r => r.Reporter)
                .WithMany()
                .HasForeignKey(r => r.ReporterID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> Reports (Reviewer relationship, Optional)
            modelBuilder.Entity<Report>()
                .HasOne(r => r.Reviewer)
                .WithMany()
                .HasForeignKey(r => r.ReviewedBy)
                .OnDelete(DeleteBehavior.NoAction);

            // Post -> Reports (One-to-Many)
            modelBuilder.Entity<Report>()
                .HasOne(r => r.Post)
                .WithMany(p => p.Reports)
                .HasForeignKey(r => r.PostID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> AuditLogs (Optional)
            modelBuilder.Entity<AuditLog>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserID)
                .OnDelete(DeleteBehavior.NoAction);

            // User -> SchoolEvents (Creator relationship)
            modelBuilder.Entity<SchoolEvent>()
                .HasOne(e => e.Creator)
                .WithMany()
                .HasForeignKey(e => e.CreatedBy)
                .OnDelete(DeleteBehavior.NoAction);

            // seeding
            modelBuilder.Entity<Role>().HasData(
                new Role { RoleID = 1, RoleName = "Admin" },
                new Role { RoleID = 2, RoleName = "Student" },
                new Role { RoleID = 3, RoleName = "Teacher" }
            );

            modelBuilder.Entity<Post>()
                .HasOne(p => p.DeletingUser)
                .WithMany()
                .HasForeignKey(p => p.DeletedBy)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Post>()
                .Property(p => p.IsDeleted)
                .HasDefaultValue(false);
        }
    }
}
