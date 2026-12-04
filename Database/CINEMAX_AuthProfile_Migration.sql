/* Run against an EXISTING CinemaDb database. Does not delete user/order/ticket data. */
USE CinemaDb;
GO
IF COL_LENGTH('dbo.Users','IsEmailVerified') IS NULL
    ALTER TABLE dbo.Users ADD IsEmailVerified BIT NOT NULL CONSTRAINT DF_USERS_EMAIL_VERIFIED DEFAULT(1) WITH VALUES;
GO
IF COL_LENGTH('dbo.Users','UpdatedAt') IS NULL
    ALTER TABLE dbo.Users ADD UpdatedAt DATETIME2(0) NULL;
GO
IF OBJECT_ID('dbo.EmailOtp','U') IS NULL
BEGIN
    CREATE TABLE dbo.EmailOtp
    (
        OtpId BIGINT IDENTITY(1,1) CONSTRAINT PK_EmailOtp PRIMARY KEY,
        UserId NVARCHAR(32) NOT NULL,
        Email NVARCHAR(254) NOT NULL,
        CodeHash NVARCHAR(255) NOT NULL,
        Purpose VARCHAR(20) NOT NULL,
        ExpiresAt DATETIME2(0) NOT NULL,
        IsUsed BIT NOT NULL CONSTRAINT DF_EmailOtp_IsUsed DEFAULT(0),
        Attempts INT NOT NULL CONSTRAINT DF_EmailOtp_Attempts DEFAULT(0),
        CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_EmailOtp_CreatedAt DEFAULT(SYSDATETIME()),
        CONSTRAINT FK_EmailOtp_Users FOREIGN KEY(UserId) REFERENCES dbo.Users(UserId) ON DELETE CASCADE,
        CONSTRAINT CK_EmailOtp_Purpose CHECK(Purpose IN ('VerifyEmail','ResetPassword'))
    );
    CREATE INDEX IX_EmailOtp_UserPurposeCreated ON dbo.EmailOtp(UserId,Purpose,CreatedAt DESC);
END
GO
IF EXISTS (SELECT 1 FROM sys.default_constraints WHERE name='DF_USERS_ROLE' AND parent_object_id=OBJECT_ID('dbo.Users'))
    ALTER TABLE dbo.Users DROP CONSTRAINT DF_USERS_ROLE;
GO
ALTER TABLE dbo.Users ADD CONSTRAINT DF_USERS_ROLE DEFAULT('Member') FOR Role;
GO
/* Existing account records stay verified. New registrations are inserted as unverified by API. */
