USE SocialMedia_Data;
GO

DECLARE @FollowerID INT = 1;
DECLARE @FollowingID INT = 2;

SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Prevent following yourself
    IF @FollowerID = @FollowingID
        THROW 50003, 'You cannot follow yourself.', 1;

    -- Insert follow relationship
    INSERT INTO dbo.Follows
        (FollowerID, FollowingID)
    VALUES
        (@FollowerID, @FollowingID);

    -- Create notification
    INSERT INTO dbo.Notifications
        (RecipientID, ActorID, NotificationType,
         PostID, CommentID, IsRead)
    VALUES
        (@FollowingID, @FollowerID, 'Followed',
         NULL, NULL, 0);

    COMMIT TRANSACTION;

    PRINT 'User followed successfully.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
GO