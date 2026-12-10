
CREATE OR ALTER TRIGGER dbo.trg_CommentLike_Changes
ON dbo.CommentLikes
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH LikeChanges AS
    (
        SELECT CommentID, COUNT(*) AS ChangeCount
        FROM inserted
        GROUP BY CommentID

        UNION ALL

        SELECT CommentID, -COUNT(*) AS ChangeCount
        FROM deleted
        GROUP BY CommentID
    ),
    LikeTotals AS
    (
        SELECT CommentID, SUM(ChangeCount) AS TotalChange
        FROM LikeChanges
        GROUP BY CommentID
    )
    UPDATE c
    SET c.LikeCount = c.LikeCount + lt.TotalChange
    FROM dbo.Comments c
    INNER JOIN LikeTotals lt
        ON c.CommentID = lt.CommentID;
END;
GO
