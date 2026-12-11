USE SocialMedia_Data;
GO

CREATE OR ALTER PROCEDURE dbo.sp_GetUserActivity
    @UserID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.UserID,
        u.Name,
        (SELECT COUNT(*)
         FROM dbo.Posts p
         WHERE p.UserID = u.UserID
           AND p.IsDeleted = 0) AS TotalPosts,

        (SELECT COUNT(*)
         FROM dbo.Comments c
         WHERE c.UserID = u.UserID
           AND c.IsDeleted = 0) AS TotalComments,

        (SELECT COUNT(*)
         FROM dbo.Follows f
         WHERE f.FollowerID = u.UserID) AS FollowingCount,

        (SELECT COUNT(*)
         FROM dbo.Follows f
         WHERE f.FollowingID = u.UserID) AS FollowersCount

    FROM dbo.Users u
    WHERE u.UserID = @UserID;
END;
GO