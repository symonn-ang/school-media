CREATE OR ALTER FUNCTION dbo.fn_GetPostLikeCount
(
    @PostID INT
)
RETURNS INT
AS
BEGIN
    DECLARE @Total INT;

    SELECT @Total = COUNT(*)
    FROM dbo.Likes
    WHERE PostID = @PostID;

    RETURN ISNULL(@Total, 0);
END;
GO
