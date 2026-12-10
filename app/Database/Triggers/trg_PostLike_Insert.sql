
CREATE OR ALTER TRIGGER dbo.trg_PostLike_Insert
ON dbo.Likes
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE p
    SET p.LikeCount = p.LikeCount + insertedLikes.TotalLikes
    FROM dbo.Posts p
    INNER JOIN (
        SELECT PostID, COUNT(*) AS TotalLikes
        FROM inserted
        GROUP BY PostID
    ) insertedLikes
        ON p.PostID = insertedLikes.PostID;
END;
GO
