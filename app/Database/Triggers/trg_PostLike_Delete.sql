
CREATE OR ALTER TRIGGER dbo.trg_PostLike_Delete
ON dbo.Likes
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE p
    SET p.LikeCount = p.LikeCount - deletedLikes.TotalLikes
    FROM dbo.Posts p
    INNER JOIN (
        SELECT PostID, COUNT(*) AS TotalLikes
        FROM deleted
        GROUP BY PostID
    ) deletedLikes
        ON p.PostID = deletedLikes.PostID;
END;
GO
