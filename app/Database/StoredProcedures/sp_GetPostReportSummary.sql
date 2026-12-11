USE SocialMedia_Data;
GO

CREATE OR ALTER PROCEDURE dbo.sp_GetPostReportSummary
    @PostID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        @PostID AS PostID,

        COUNT(*) AS TotalReports,

        SUM(CASE
            WHEN Status = 'Pending' THEN 1
            ELSE 0
        END) AS PendingReports,

        SUM(CASE
            WHEN Status = 'Resolved' THEN 1
            ELSE 0
        END) AS ResolvedReports,

        SUM(CASE
            WHEN Status = 'Rejected' THEN 1
            ELSE 0
        END) AS RejectedReports

    FROM dbo.Reports
    WHERE PostID = @PostID;
END;
GO