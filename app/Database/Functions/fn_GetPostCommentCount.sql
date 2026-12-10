
CREATE OR ALTER FUNCTION dbo.fn_GetPostCommentCount
(
    @PostID INT
)
RETURNS INT
AS
BEGIN
    DECLARE @Total INT;

    SELECT @Total = COUNT(*)
    FROM dbo.Comments
    WHERE PostID = @PostID
      AND IsDeleted = 0;

    RETURN ISNULL(@Total, 0);
END;
GO
