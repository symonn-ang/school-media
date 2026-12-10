
CREATE OR ALTER FUNCTION dbo.fn_GetUserPostCount
(
    @UserID INT
)
RETURNS INT
AS
BEGIN
    DECLARE @Total INT;

    SELECT @Total = COUNT(*)
    FROM dbo.Posts
    WHERE UserID = @UserID
      AND IsDeleted = 0;

    RETURN ISNULL(@Total, 0);
END;
GO
