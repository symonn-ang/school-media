USE SocialMedia_Data;
GO

CREATE OR ALTER PROCEDURE dbo.sp_AdminResolveReport
    @ReportID INT,
    @AdminID INT,
    @Status NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Validate status
        IF @Status NOT IN ('Resolved', 'Rejected')
            THROW 50004, 'Invalid report status.', 1;

        -- Update report
        UPDATE dbo.Reports
        SET
            Status = @Status,
            ReviewedBy = @AdminID
        WHERE ReportID = @ReportID
          AND Status = 'Pending';

        IF @@ROWCOUNT = 0
            THROW 50005, 'Report not found or already reviewed.', 1;

        COMMIT TRANSACTION;

        SELECT 'Report updated successfully.' AS Message;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH;
END;
GO