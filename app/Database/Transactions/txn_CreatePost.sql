USE SocialMedia_Data;
GO

DECLARE @UserID INT = 1;
DECLARE @Content NVARCHAR(MAX) = 'My first post!';
DECLARE @ImageURL NVARCHAR(MAX) = NULL;
DECLARE @NewPostID INT;

SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Insert the post
    INSERT INTO dbo.Posts
        (UserID, Content, ImageURL)
    VALUES
        (@UserID, @Content, @ImageURL);

    SET @NewPostID = SCOPE_IDENTITY();

    -- Verify the newly created post
    IF NOT EXISTS (
        SELECT 1
        FROM dbo.Posts
        WHERE PostID = @NewPostID
    )
        THROW 50001, 'Post creation failed.', 1;

    COMMIT TRANSACTION;

    SELECT @NewPostID AS CreatedPostID,
           'Post created successfully.' AS Message;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
GO