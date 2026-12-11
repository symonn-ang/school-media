USE SocialMedia_Data;
GO

DECLARE @UserID INT = 1;
DECLARE @PostID INT = 1;
DECLARE @Content NVARCHAR(MAX) = 'Nice post!';

SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Insert comment
    INSERT INTO dbo.Comments
        (UserID, PostID, Content)
    VALUES
        (@UserID, @PostID, @Content);

    -- Update post comment count
    UPDATE dbo.Posts
    SET CommentCount = CommentCount + 1
    WHERE PostID = @PostID
      AND IsDeleted = 0;

    IF @@ROWCOUNT = 0
        THROW 50002, 'Post not found or unavailable.', 1;

    COMMIT TRANSACTION;

    PRINT 'Comment added successfully.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
GO