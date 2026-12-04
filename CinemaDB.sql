/*
===============================================================================
UNICORN CINEMA - FRESH DATABASE SCRIPT
SQL Server | Database: cinema_db
===============================================================================
CẢNH BÁO:
- Script này tạo database MỚI tên cinema_db.
- Nếu cinema_db đã tồn tại, script sẽ DỪNG và KHÔNG xóa database cũ.
- Muốn tạo database với tên khác, sửa @DatabaseName ở phần đầu.
- Chạy trong SSMS bằng tài khoản có quyền CREATE DATABASE.
- Dữ liệu mẫu là dữ liệu minh họa; lịch chiếu mẫu được tạo tương đối theo giờ chạy.

Bao gồm:
THEATERS, ROOMS, SEATS, VOUCHERS, MOVIES, USERS, DEVICE_LOGS,
SHOWTIMES, ORDERS, SHOWTIME_SEATS, TICKETS, PAYMENTS.
===============================================================================
*/

CREATE DATABASE CinemaDb;
GO

USE CinemaDb;
GO
-------------------------------------------------------------------------------
-- 1. THEATERS
-------------------------------------------------------------------------------
CREATE TABLE Theater
(
    TheaterId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_THEATERS PRIMARY KEY,
    TheaterName NVARCHAR(255) NOT NULL,
    Location NVARCHAR(255) NOT NULL,
    Phone VARCHAR(20) NULL
);
--DROP PROC DeleteTheater
CREATE OR ALTER PROC DeleteTheater(
    @TheaterId SMALLINT
)
AS 
    IF NOT EXISTS(SELECT * FROM Room WHERE TheaterId = @TheaterId)
        DELETE FROM Theater WHERE TheaterId = @TheaterId;

-------------------------------------------------------------------------------
-- 2. ROOMS
-------------------------------------------------------------------------------
CREATE TABLE Room
(
    RoomId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_ROOMS PRIMARY KEY,
    TheaterId SMALLINT NOT NULL,
    RoomName NVARCHAR(100) NOT NULL,
    TotalSeats INT NOT NULL,
    NodeId NVARCHAR(100) NULL,
    CONSTRAINT FK_ROOMS_THEATERS
        FOREIGN KEY (TheaterId) REFERENCES dbo.Theater(TheaterId),
    CONSTRAINT CK_ROOMS_TOTAL_SEATS CHECK (TotalSeats >= 0)
);
GO
CREATE OR ALTER PROC DeleteRoom(
    @RoomId SMALLINT
)
AS
    IF NOT EXISTS(SELECT * FROM Seat WHERE RoomId = @RoomId)
        AND NOT EXISTS(SELECT * FROM Showtime WHERE RoomId = @RoomId)
        DELETE FROM Room WHERE RoomId = @RoomId;

-------------------------------------------------------------------------------
-- 3. SEATS
-------------------------------------------------------------------------------
CREATE TABLE Seat
(
    SeatId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_SEATS PRIMARY KEY,
    RoomId SMALLINT NOT NULL,
    SeatRow NVARCHAR(5) NOT NULL,
    SeatNumber INT NOT NULL,
    SeatType VARCHAR(20) NOT NULL
        CONSTRAINT DF_SEATS_SEAT_TYPE DEFAULT ('STANDARD'),
    CONSTRAINT FK_SEATS_ROOMS
        FOREIGN KEY (RoomId) REFERENCES Room(RoomId),
    CONSTRAINT CK_SEATS_TYPE CHECK (SeatType IN ('STANDARD','VIP','COUPLE')),
    CONSTRAINT CK_SEATS_NUMBER CHECK (SeatNumber > 0),
    CONSTRAINT UQ_SEATS_ROOM_POSITION UNIQUE (RoomId, SeatRow, SeatNumber)
);
GO
CREATE OR ALTER PROC DeleteSeat(
    @SeatId SMALLINT
)
AS 
    IF NOT EXISTS(SELECT * FROM ShowtimeSeat WHERE SeatId = @SeatId)
        DELETE FROM Seat WHERE SeatId = @SeatId;

-------------------------------------------------------------------------------
-- 4. VOUCHERS
-------------------------------------------------------------------------------
CREATE TABLE Voucher
(
    VoucherId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_VOUCHERS PRIMARY KEY,
    Code VARCHAR(50) NOT NULL
        CONSTRAINT UQ_VOUCHERS_CODE UNIQUE,
    DiscountPercent DECIMAL(5,2) NULL,
    DiscountAmount DECIMAL(18,2) NULL,
    MinOrderVal DECIMAL(18,2) NULL,
    ExpiredAt DATETIME2(0) NULL,
    CONSTRAINT CK_VOUCHERS_DISCOUNT CHECK
    (
        (DiscountPercent IS NOT NULL AND DiscountAmount IS NULL
            AND DiscountPercent BETWEEN 1 AND 100)
        OR
        (DiscountPercent IS NULL AND DiscountAmount IS NOT NULL
            AND DiscountAmount > 0)
    ),
    CONSTRAINT CK_VOUCHERS_MIN_ORDER CHECK
        (MinOrderVal IS NULL OR MinOrderVal >= 0)
);

-------------------------------------------------------------------------------
-- 5. MOVIES
-------------------------------------------------------------------------------
CREATE TABLE Movie
(
    MovieId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_MOVIES PRIMARY KEY,
    Title NVARCHAR(255) NOT NULL,
    DurationMin INT NOT NULL,
    AgeRating VARCHAR(20) NULL,
    ReleaseDate DATE NULL,
    PosterUrl NVARCHAR(1000) NULL,
    BannerUrl NVARCHAR(255) NULL,
    status VARCHAR(20) NULL,
    Description NVARCHAR(MAX),
    CONSTRAINT CK_MOVIES_DURATION CHECK (DurationMin >= 0),
    CONSTRAINT CK_MOVIES_STATUS CHECK (status IN (N'Phim Sắp Chiếu',N'Phim Đang Chiếu',N'Phim Kết Thúc'))
);
CREATE PROC DeleteMovie(
    @MovieId SMALLINT
)
AS 
    IF NOT EXISTS(SELECT * FROM Showtime WHERE MovieId = @MovieId)
        DELETE FROM Movie WHERE MovieId = @MovieId;


-------------------------------------------------------------------------------
-- 6. USERS
-- password_hash lưu chuỗi hash do backend tạo, tuyệt đối không lưu mật khẩu thô.
-------------------------------------------------------------------------------
CREATE TABLE Users
(
    UserId NVARCHAR(32) NOT NULL
        CONSTRAINT PK_USERS PRIMARY KEY,
    Email NVARCHAR(254) NOT NULL,
    Phone VARCHAR(20) NULL,
    Password NVARCHAR(255) NULL,
    Surname NVARCHAR(150) NOT NULL,
    GivenName NVARCHAR(150) NOT NULL,
    Role VARCHAR(20) NOT NULL
        CONSTRAINT DF_USERS_ROLE DEFAULT ('Member'),
    CreatedAt DATETIME2(0) NOT NULL
        CONSTRAINT DF_USERS_CREATED_AT DEFAULT (SYSDATETIME()),
    CONSTRAINT UQ_USERS_EMAIL UNIQUE (Email)
);
GO
ALTER TABLE dbo.Users ADD IsEmailVerified BIT NOT NULL CONSTRAINT DF_USERS_EMAIL_VERIFIED DEFAULT(1);
ALTER TABLE dbo.Users ADD UpdatedAt DATETIME2(0) NULL;
GO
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
GO
CREATE OR ALTER PROC AddUser(
    @Email NVARCHAR(254),
    @Phone VARCHAR(20),
    @Password NVARCHAR(255),
    @Surname NVARCHAR(150),
    @GivenName NVARCHAR(150),
    @Role VARCHAR(20)
)
AS
    IF NOT EXISTS (
        SELECT * FROM Users WHERE Email = @Email
    )
        INSERT INTO Users(
            Email,
            Phone,
            Password,
            Surname,
            GivenName,
            Role
        )
        VALUES (
            @Email,
            @Phone,
            @Password,
            @Surname,
            @GivenName,
            @Role
        );
GO


-------------------------------------------------------------------------------
-- 7. DEVICE_LOGS
-------------------------------------------------------------------------------
CREATE TABLE DeviceLog
(
    LogId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_DEVICE_LOGS PRIMARY KEY,
    RoomId SMALLINT NOT NULL,
    Command NVARCHAR(255) NOT NULL,
    Status VARCHAR(20) NOT NULL
        CONSTRAINT DF_DEVICE_LOGS_STATUS DEFAULT ('PENDING'),
    CreatedAt DATETIME2(0) NOT NULL
        CONSTRAINT DF_DEVICE_LOGS_CREATED_AT DEFAULT (SYSDATETIME()),
    CONSTRAINT FK_DEVICE_LOGS_ROOMS
        FOREIGN KEY (RoomId) REFERENCES Room(RoomId),
    CONSTRAINT CK_DEVICE_LOGS_STATUS CHECK (status IN ('SUCCESS','FAILED','PENDING'))
);

-------------------------------------------------------------------------------
-- 8. SHOWTIMES
-------------------------------------------------------------------------------
CREATE TABLE Showtime
(
    ShowtimeId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_SHOWTIMES PRIMARY KEY,
    MovieId SMALLINT NOT NULL,
    RoomId SMALLINT NOT NULL,
    StartTime DATETIME2(0) NOT NULL,
    EndTime DATETIME2(0) NOT NULL,
    BasePrice DECIMAL(18,2) NOT NULL,
    CONSTRAINT FK_SHOWTIMES_MOVIES
        FOREIGN KEY (MovieId) REFERENCES Movie(MovieId),
    CONSTRAINT FK_SHOWTIMES_ROOMS
        FOREIGN KEY (RoomId) REFERENCES Room(RoomId),
    CONSTRAINT CK_SHOWTIMES_TIME_PRICE CHECK (EndTime > StartTime AND BasePrice >= 0)
);

CREATE INDEX IX_SHOWTIMES_ROOM_START ON Showtime(RoomId, StartTime);
CREATE INDEX IX_SHOWTIMES_MOVIE_START ON Showtime(MovieId, StartTime);

CREATE OR ALTER PROC AddShowtime(
    @MovieId SMALLINT,
    @RoomId SMALLINT,
    @StartTime DATETIME2(0),
    @EndTime DATETIME2(0),
    @BasePrice DECIMAL(18,2)
)
AS
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM Seat
        WHERE RoomId = @RoomId
    )
        THROW 50001, N'Phòng chiếu chưa có ghế!', 1;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Bước 1: Tạo suất chiếu
        INSERT INTO Showtime(
            MovieId,
            RoomId,
            StartTime,
            EndTime,
            BasePrice
        )
        VALUES (
            @MovieId,
            @RoomId,
            @StartTime,
            @EndTime,
            @BasePrice
        );

        DECLARE @ShowtimeId SMALLINT;

        SET @ShowtimeId = CAST(SCOPE_IDENTITY() AS SMALLINT);

        -- Bước 2: Tạo ghế cho suất chiếu và tính giá theo loại ghế
        INSERT INTO ShowtimeSeat(
            ShowtimeId,
            SeatId,
            Price,
            Status,
            Version
        )
        SELECT
            @ShowtimeId,
            SeatId,
            CASE
                WHEN UPPER(SeatType) = 'NORMAL'
                    THEN @BasePrice

                WHEN UPPER(SeatType) = 'VIP'
                    THEN @BasePrice * 1.5

                ELSE @BasePrice
            END AS Price,
            'AVAILABLE',
            1
        FROM Seat
        WHERE RoomId = @RoomId;

        -- Bước 3: Hoàn tất giao dịch
        COMMIT TRANSACTION;

        SELECT @ShowtimeId AS ShowtimeId;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END;
GO

CREATE PROC DeleteShowtime(
    @id SMALLINT
)
AS
    IF NOT EXISTS(
        SELECT *
        FROM Ticket t
        INNER JOIN ShowtimeSeat ss
            ON t.ShowtimeSeatId = ss.ShowtimeSeatId
        WHERE ss.ShowtimeId = @id
    )
    BEGIN
        DELETE FROM ShowtimeSeat
        WHERE ShowtimeId = @id;

        DELETE FROM Showtime
        WHERE ShowtimeId = @id;
    END

-------------------------------------------------------------------------------
-- 9. ORDERS
-------------------------------------------------------------------------------
CREATE TABLE Orders
(
    OrderId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_ORDERS PRIMARY KEY,
    UserId SMALLINT NOT NULL,
    VoucherId SMALLINT NULL,
    TotalAmount DECIMAL(18,2) NOT NULL,
    PaymentMethod VARCHAR(30) NOT NULL,
    Status VARCHAR(20) NOT NULL
        CONSTRAINT DF_ORDERS_STATUS DEFAULT ('PENDING'),
    CreatedAt DATETIME2(0) NOT NULL
        CONSTRAINT DF_ORDERS_CREATED_AT DEFAULT (SYSDATETIME()),
    ExpiresAt DATETIME2(0) NULL,
    CONSTRAINT FK_ORDERS_USERS FOREIGN KEY (UserId) REFERENCES Users(UserId),
    CONSTRAINT FK_ORDERS_VOUCHERS FOREIGN KEY (VoucherId) REFERENCES Voucher(VoucherId),
    CONSTRAINT CK_ORDERS_TOTAL_AMOUNT CHECK (TotalAmount >= 0),
    CONSTRAINT CK_ORDERS_PAYMENT_METHOD CHECK (PaymentMethod IN ('BANK_TRANSFER', 'CASH')),
    CONSTRAINT CK_ORDERS_STATUS CHECK (Status IN ('PENDING','PAID','CANCELLED'))
);


CREATE INDEX IX_ORDERS_USER_CREATED ON Orders(UserId, CreatedAt DESC);

CREATE PROC DeleteOrder(
    @id SMALLINT
)
AS
    IF NOT EXISTS(SELECT * FROM Ticket WHERE OrderId = @id)
        AND NOT EXISTS(SELECT * FROM Payment WHERE OrderId = @id)
    BEGIN
        UPDATE ShowtimeSeat
        SET LockedByOrderId = NULL,
            LockedUntil = NULL,
            Status = 'AVAILABLE'
        WHERE LockedByOrderId = @id;

        DELETE FROM Orders
        WHERE OrderId = @id;
    END

-------------------------------------------------------------------------------
-- 10. SHOWTIME_SEATS
-------------------------------------------------------------------------------
CREATE TABLE ShowtimeSeat
(
    ShowtimeSeatId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_SHOWTIME_SEATS PRIMARY KEY,
    ShowtimeId SMALLINT NOT NULL,
    SeatId SMALLINT NOT NULL,
    Price DECIMAL(18,2) NOT NULL,
    Status VARCHAR(20) NOT NULL
        CONSTRAINT DF_SHOWTIME_SEATS_STATUS DEFAULT ('AVAILABLE'),
    Version INT NOT NULL
        CONSTRAINT DF_SHOWTIME_SEATS_VERSION DEFAULT (1),
    LockedUntil DATETIME2(0) NULL,
    LockedByOrderId SMALLINT NULL,
    CONSTRAINT FK_SHOWTIME_SEATS_SHOWTIMES
        FOREIGN KEY (ShowtimeId) REFERENCES Showtime(ShowtimeId),
    CONSTRAINT FK_SHOWTIME_SEATS_SEATS
        FOREIGN KEY (SeatId) REFERENCES Seat(SeatId),
    CONSTRAINT FK_SHOWTIME_SEATS_LOCKED_ORDER
        FOREIGN KEY (LockedByOrderId) REFERENCES Orders(OrderId),
    CONSTRAINT CK_SHOWTIME_SEATS_PRICE CHECK (Price >= 0),
    CONSTRAINT CK_SHOWTIME_SEATS_STATUS CHECK (Status IN ('AVAILABLE','LOCKED','BOOKED')),
    CONSTRAINT CK_SHOWTIME_SEATS_VERSION CHECK (Version >= 1),
    CONSTRAINT UQ_SHOWTIME_SEATS_SHOWTIME_SEAT UNIQUE (ShowtimeId, SeatId)
);
CREATE OR ALTER PROC LockSeat
    @id SMALLINT,
    @orderId SMALLINT
AS
BEGIN
    UPDATE ShowtimeSeat
    SET Status = 'LOCKED',
        LockedUntil = DATEADD(MINUTE, 10, SYSDATETIME()),
        LockedByOrderId = @orderId,
        Version = Version + 1
    WHERE ShowtimeSeatId = @id
      AND (
            Status = 'AVAILABLE'
            OR (
                Status = 'LOCKED'
                AND LockedUntil < SYSDATETIME()
            )
          );
END;
GO

CREATE OR ALTER PROC UnlockSeat
    @id SMALLINT,
    @orderId SMALLINT
AS
BEGIN
    UPDATE ShowtimeSeat
    SET Status = 'AVAILABLE',
        LockedUntil = NULL,
        LockedByOrderId = NULL,
        Version = Version + 1
    WHERE ShowtimeSeatId = @id
      AND Status = 'LOCKED'
      AND LockedByOrderId = @orderId;
END;
GO
CREATE OR ALTER PROC BookSeat
    @id SMALLINT,
    @orderId SMALLINT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE ShowtimeSeat
    SET Status = 'BOOKED',
        LockedUntil = NULL,
        LockedByOrderId = NULL,
        Version = Version + 1
    WHERE ShowtimeSeatId = @id
      AND Status = 'LOCKED'
      AND LockedByOrderId = @orderId
      AND LockedUntil > SYSDATETIME();
END;
GO
CREATE OR ALTER PROC ReleaseExpiredSeats
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE ShowtimeSeat
    SET Status = 'AVAILABLE',
        LockedUntil = NULL,
        LockedByOrderId = NULL,
        Version = Version + 1
    WHERE Status = 'LOCKED'
      AND LockedUntil <= SYSDATETIME();
END;
GO

-------------------------------------------------------------------------------
-- 11. TICKETS
-------------------------------------------------------------------------------
CREATE TABLE Ticket
(
    TicketId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_TICKETS PRIMARY KEY,
    OrderId SMALLINT NOT NULL,
    ShowtimeSeatId SMALLINT NOT NULL,
    QrCode NVARCHAR(255) NULL,
    Status VARCHAR(20) NOT NULL
        CONSTRAINT DF_TICKETS_STATUS DEFAULT ('VALID'),
    CheckingAt DATETIME2(0) NULL,
    CONSTRAINT FK_TICKETS_ORDERS FOREIGN KEY (OrderId) REFERENCES Orders(OrderId),
    CONSTRAINT FK_TICKETS_SHOWTIME_SEATS FOREIGN KEY (ShowtimeSeatId) REFERENCES ShowtimeSeat(ShowtimeSeatId),
    CONSTRAINT CK_TICKETS_STATUS CHECK (Status IN ('VALID','USED','EXPIRED')),
    CONSTRAINT UQ_TICKETS_ORDER_ST_SEAT UNIQUE (OrderId, ShowtimeSeatId)
);

-- Mỗi ghế suất chiếu chỉ có tối đa một vé còn hiệu lực/đã sử dụng.
CREATE UNIQUE INDEX UX_TICKETS_ACTIVE_ST_SEAT
ON Ticket(ShowtimeSeatId)
WHERE Status IN ('VALID','USED');

-------------------------------------------------------------------------------
-- 12. PAYMENTS
-------------------------------------------------------------------------------
CREATE TABLE Payment
(
    PaymentId SMALLINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_PAYMENTS PRIMARY KEY,
    OrderId SMALLINT NOT NULL,
    Provider NVARCHAR(30) NOT NULL,
    ProviderTransactionId NVARCHAR(150) NULL,
    Amount DECIMAL(18,2) NOT NULL,
    Status VARCHAR(20) NOT NULL
        CONSTRAINT DF_PAYMENTS_STATUS DEFAULT ('PENDING'),
    CreatedAt DATETIME2(0) NOT NULL
        CONSTRAINT DF_PAYMENTS_CREATED_AT DEFAULT (SYSDATETIME()),
    PaidAt DATETIME2(0) NULL,
    ResponsePayload NVARCHAR(MAX) NULL,
    CONSTRAINT FK_PAYMENTS_ORDERS FOREIGN KEY (OrderId) REFERENCES Orders(OrderId),
    CONSTRAINT CK_PAYMENTS_AMOUNT CHECK (Amount >= 0),
    CONSTRAINT CK_PAYMENTS_STATUS CHECK (Status IN ('PENDING','SUCCESS','FAILED','REFUNDED'))
);

CREATE UNIQUE INDEX UX_PAYMENTS_PROVIDER_TXN
ON Payment(Provider, ProviderTransactionId)
WHERE ProviderTransactionId IS NOT NULL;



CREATE OR ALTER PROC ConfirmPayment
(
    @Id SMALLINT,
    @TransactionId NVARCHAR(150)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE
            @OrderId SMALLINT,
            @Amount DECIMAL(18,2),
            @PaymentStatus VARCHAR(20);

        -- 1. Lấy Payment và khóa bản ghi
        SELECT
            @OrderId = OrderId,
            @Amount = Amount,
            @PaymentStatus = Status
        FROM Payment WITH (UPDLOCK, HOLDLOCK)
        WHERE PaymentId = @Id;

        IF @OrderId IS NULL
            THROW 50001, N'Payment không tồn tại!', 1;

        IF @PaymentStatus <> 'PENDING'
            THROW 50002, N'Payment không ở trạng thái PENDING!', 1;

        -- 2. Kiểm tra Order
        IF NOT EXISTS
        (
            SELECT 1
            FROM Orders WITH (UPDLOCK, HOLDLOCK)
            WHERE OrderId = @OrderId
              AND Status = 'PENDING'
              AND TotalAmount = @Amount
              AND (ExpiresAt IS NULL OR ExpiresAt > SYSDATETIME())
        )
            THROW 50003, N'Order không hợp lệ hoặc đã hết hạn!', 1;

        -- 3. Kiểm tra và khóa các ghế
        IF NOT EXISTS
        (
            SELECT 1
            FROM ShowtimeSeat WITH (UPDLOCK, HOLDLOCK)
            WHERE LockedByOrderId = @OrderId
              AND Status = 'LOCKED'
              AND LockedUntil > SYSDATETIME()
        )
            THROW 50004, N'Không có ghế được giữ hợp lệ!', 1;

        IF EXISTS
        (
            SELECT 1
            FROM ShowtimeSeat WITH (UPDLOCK, HOLDLOCK)
            WHERE LockedByOrderId = @OrderId
              AND
              (
                  Status <> 'LOCKED'
                  OR LockedUntil IS NULL
                  OR LockedUntil <= SYSDATETIME()
              )
        )
            THROW 50005, N'Ghế đã hết thời gian giữ!', 1;

        -- 4. Kiểm tra TransactionId
        IF EXISTS
        (
            SELECT 1
            FROM Payment
            WHERE ProviderTransactionId = @TransactionId
              AND PaymentId <> @Id
        )
            THROW 50006, N'Mã giao dịch đã được sử dụng!', 1;

        -- 5. Lưu danh sách ghế
        DECLARE @Seats TABLE
        (
            ShowtimeSeatId SMALLINT PRIMARY KEY
        );

        INSERT INTO @Seats (ShowtimeSeatId)
        SELECT ShowtimeSeatId
        FROM ShowtimeSeat
        WHERE LockedByOrderId = @OrderId
          AND Status = 'LOCKED'
          AND LockedUntil > SYSDATETIME();

        -- 6. Cập nhật Payment
        UPDATE Payment
        SET
            Status = 'SUCCESS',
            ProviderTransactionId = @TransactionId,
            PaidAt = SYSDATETIME()
        WHERE PaymentId = @Id
          AND Status = 'PENDING';

        IF @@ROWCOUNT = 0
            THROW 50007, N'Không thể cập nhật Payment!', 1;

        -- 7. Cập nhật Order
        UPDATE Orders
        SET Status = 'PAID'
        WHERE OrderId = @OrderId
          AND Status = 'PENDING';

        IF @@ROWCOUNT = 0
            THROW 50008, N'Không thể cập nhật Order!', 1;

        -- 8. Chuyển ghế thành BOOKED
        UPDATE ss
        SET
            Status = 'BOOKED',
            LockedUntil = NULL,
            LockedByOrderId = NULL,
            Version = Version + 1
        FROM ShowtimeSeat ss
        INNER JOIN @Seats s
            ON ss.ShowtimeSeatId = s.ShowtimeSeatId;

        -- 9. Tạo Ticket và mã vé
        INSERT INTO Ticket
        (
            OrderId,
            ShowtimeSeatId,
            QrCode,
            Status
        )
        SELECT
            @OrderId,
            s.ShowtimeSeatId,
            CONCAT(
                'CINEMAX-',
                UPPER(REPLACE(CONVERT(VARCHAR(36), NEWID()), '-', ''))
            ),
            'VALID'
        FROM @Seats s
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM Ticket t
            WHERE t.OrderId = @OrderId
              AND t.ShowtimeSeatId = s.ShowtimeSeatId
        );

        -- 10. Commit
        COMMIT TRANSACTION;

        -- 11. Trả về danh sách vé
        SELECT *
        FROM Ticket
        WHERE OrderId = @OrderId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END;
GO



CREATE OR ALTER PROCEDURE dbo.sp_Dashboard_GetData
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. THỐNG KÊ TỔNG QUAN
    SELECT
        (SELECT COUNT_BIG(*) FROM dbo.Movie) AS TotalMovies,
        (SELECT COUNT_BIG(*) FROM dbo.Theater) AS TotalTheaters,
        (SELECT COUNT_BIG(*) FROM dbo.Room) AS TotalRooms,
        (SELECT COUNT_BIG(*) FROM dbo.Orders) AS TotalOrders,
        (SELECT COUNT_BIG(*) FROM dbo.Ticket) AS TotalTickets,

        (
            SELECT COUNT_BIG(*)
            FROM dbo.Payment
            WHERE Status = 'SUCCESS'
        ) AS SuccessfulPayments,

        (
            SELECT COALESCE(SUM(Amount), 0)
            FROM dbo.Payment
            WHERE Status = 'SUCCESS'
        ) AS TotalRevenue;


    -- 2. DOANH THU 7 NGÀY GẦN NHẤT
    ;WITH Calendar AS
    (
        SELECT DATEADD(
            DAY,
            -6,
            CONVERT(date, GETDATE())
        ) AS RevenueDate

        UNION ALL

        SELECT DATEADD(DAY, 1, RevenueDate)
        FROM Calendar
        WHERE RevenueDate < CONVERT(date, GETDATE())
    ),
    DailyRevenue AS
    (
        SELECT
            CONVERT(date, COALESCE(PaidAt, CreatedAt)) AS RevenueDate,
            SUM(Amount) AS Revenue
        FROM dbo.Payment
        WHERE Status = 'SUCCESS'
            AND COALESCE(PaidAt, CreatedAt)
                >= DATEADD(DAY, -6, CONVERT(date, GETDATE()))
            AND COALESCE(PaidAt, CreatedAt)
                < DATEADD(DAY, 1, CONVERT(date, GETDATE()))
        GROUP BY CONVERT(date, COALESCE(PaidAt, CreatedAt))
    )
    SELECT
        Calendar.RevenueDate,
        COALESCE(DailyRevenue.Revenue, 0) AS Revenue
    FROM Calendar
    LEFT JOIN DailyRevenue
        ON Calendar.RevenueDate = DailyRevenue.RevenueDate
    ORDER BY Calendar.RevenueDate
    OPTION (MAXRECURSION 10);


    -- 3. 5 ĐƠN HÀNG GẦN NHẤT
    SELECT TOP (5)
        OrderId,
        TotalAmount,
        PaymentMethod,
        Status,
        CreatedAt
    FROM dbo.Orders
    ORDER BY CreatedAt DESC, OrderId DESC;

END;
GO



-------------------------------------------------------------------------------
-- 13. DỮ LIỆU MẪU
-------------------------------------------------------------------------------
BEGIN TRY
    BEGIN TRANSACTION;

    INSERT INTO Theater(TheaterName, Location, Phone)
    VALUES
        (N'CGV Vincom Center Đồng Khởi', N'72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM', '19006017'),
        (N'CGV Crescent Mall', N'101 Tôn Dật Tiên, Tân Phú, Quận 7, TP.HCM', '19006017'),
        (N'Lotte Cinema Landmark 81', N'720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM', '02838244444');

    INSERT INTO Room(TheaterId, RoomName, TotalSeats, NodeId)
    VALUES
        -- Rạp 1: CGV Vincom Đồng Khởi
        (1, N'Phòng 01 (IMAX)', 30, 'NODE_DK_IMAX_01'),
        (1, N'Phòng 02 (Gold Class)', 20, 'NODE_DK_GC_02'),

        -- Rạp 2: CGV Crescent Mall
        (2, N'Phòng 01 (Standard)', 30, 'NODE_CM_STD_01'),

        -- Rạp 3: Lotte Cinema Landmark 81
        (3, N'Phòng Super Flex', 30, 'NODE_LM_SF_01');

    -- Tạo ghế: phòng 1 có A-E mỗi hàng 6 ghế; phòng 2 có A-D mỗi hàng 5 ghế;
    -- phòng 3 có A-E mỗi hàng 6 ghế. Một số ghế được đánh dấu VIP.
    DECLARE @RoomId SMALLINT, @RowNo INT, @SeatNo INT, @Rows INT, @PerRow INT;
    DECLARE RoomCursor CURSOR LOCAL FAST_FORWARD FOR
        SELECT RoomId,
               CASE WHEN TotalSeats = 20 THEN 4 ELSE 5 END AS RowsCount,
               CASE WHEN TotalSeats = 20 THEN 5 ELSE 6 END AS SeatsPerRow
        FROM Room;

    OPEN RoomCursor;
    FETCH NEXT FROM RoomCursor INTO @RoomId, @Rows, @PerRow;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        SET @RowNo = 1;
        WHILE @RowNo <= @Rows
        BEGIN
            SET @SeatNo = 1;
            WHILE @SeatNo <= @PerRow
            BEGIN
                INSERT INTO dbo.Seat(RoomId, SeatRow, SeatNumber, SeatType)
                VALUES
                (
                    @RoomId,
                    CONVERT(NVARCHAR(5), NCHAR(64 + @RowNo)),
                    @SeatNo,
                    CASE WHEN @RowNo >= @Rows - 1 THEN 'VIP' ELSE 'STANDARD' END
                );
                SET @SeatNo += 1;
            END;
            SET @RowNo += 1;
        END;

        FETCH NEXT FROM RoomCursor INTO @RoomId, @Rows, @PerRow;
    END;

    CLOSE RoomCursor;
    DEALLOCATE RoomCursor;

    INSERT INTO Voucher(Code, DiscountPercent, DiscountAmount, MinOrderVal, ExpiredAt)
    VALUES
        ('UNICORN10', 10, NULL, 100000, DATEADD(DAY, 90, SYSDATETIME())),
        ('WELCOME50K', NULL, 50000, 200000, DATEADD(DAY, 60, SYSDATETIME()));

    INSERT INTO Movie(Title, DurationMin, AgeRating, ReleaseDate, PosterUrl, Status)
    VALUES
        ('Avatar: Fire and Ash', 190, 'P', '2026-12-18',NULL , 'COMING_SOON'),
        ('Avengers: Doomsday', 160, 'C13', '2026-05-01',NULL , 'NOW_SHOWING'),
        (N'Thám Tử Lừng Danh Conan: Movie 28', 110, 'P', '2026-04-20',NULL, 'NOW_SHOWING'),
        ('Dune: Messiah', 155, 'C16', '2026-10-20',NULL, 'NOW_SHOWING');

    -- Tạo lịch chiếu tương lai tương đối với thời điểm chạy script.
    INSERT INTO Showtime(MovieId, RoomId, StartTime, EndTime, BasePrice)
    VALUES
        -- Phim Avengers: Doomsday (movie_id = 2) chiếu tại Phòng 01 - IMAX (room_id = 1)
        (2, 1, '2026-10-22 09:30:00', '2026-10-22 12:10:00', 120000.00),
        (2, 1, '2026-10-22 14:00:00', '2026-10-22 16:40:00', 140000.00),
        (2, 1, '2026-10-22 18:30:00', '2026-10-22 21:10:00', 150000.00),

        -- Phim Dune: Messiah (movie_id = 4) chiếu tại Phòng Gold Class (room_id = 2)
        (4, 2, '2026-10-22 15:00:00', '2026-10-22 17:35:00', 250000.00),
        (4, 2, '2026-10-22 19:00:00', '2026-10-22 21:35:00', 280000.00),

        -- Phim Conan Movie 28 (movie_id = 3) chiếu tại CGV Crescent Mall (room_id = 3)
        (3, 3, '2026-10-22 10:00:00', '2026-10-22 11:50:00', 90000.00),
        (3, 3, '2026-10-22 16:00:00', '2026-10-22 17:50:00', 110000.00);

    -- Sinh trạng thái ghế cho từng suất chiếu từ ghế trong phòng.
    INSERT INTO ShowtimeSeat(ShowtimeId, SeatId, Price, Status, Version)
    SELECT st.ShowtimeId, s.SeatId, st.BasePrice, 'AVAILABLE', 1
    FROM Showtime st
    INNER JOIN Seat s ON s.RoomId = st.RoomId;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO

-------------------------------------------------------------------------------
-- 14. KIỂM TRA SAU KHI TẠO
-------------------------------------------------------------------------------
SELECT N'THEATERS' AS table_name, COUNT_BIG(*) AS RowCountS FROM dbo.Theater
UNION ALL SELECT N'ROOMS', COUNT_BIG(*) FROM dbo.Room
UNION ALL SELECT N'SEATS', COUNT_BIG(*) FROM dbo.Seat
UNION ALL SELECT N'VOUCHERS', COUNT_BIG(*) FROM dbo.Voucher
UNION ALL SELECT N'MOVIES', COUNT_BIG(*) FROM dbo.Movie
UNION ALL SELECT N'USERS', COUNT_BIG(*) FROM dbo.Users
UNION ALL SELECT N'DEVICE_LOGS', COUNT_BIG(*) FROM dbo.DeviceLog
UNION ALL SELECT N'SHOWTIMES', COUNT_BIG(*) FROM dbo.Showtime
UNION ALL SELECT N'ORDERS', COUNT_BIG(*) FROM dbo.Orders
UNION ALL SELECT N'SHOWTIME_SEATS', COUNT_BIG(*) FROM dbo.ShowtimeSeat
UNION ALL SELECT N'TICKETS', COUNT_BIG(*) FROM dbo.Ticket
UNION ALL SELECT N'PAYMENTS', COUNT_BIG(*) FROM dbo.Payment
ORDER BY table_name;

SELECT
    st.ShowtimeId,
    m.Title,
    r.RoomName AS room_name,
    st.StartTime,
    st.EndTime,
    st.BasePrice,
    COUNT(ss.ShowtimeSeatId) AS total_showtime_seats
FROM dbo.Showtime st
JOIN dbo.Movie m ON m.MovieId = st.MovieId
JOIN dbo.Room r ON r.RoomId = st.RoomId
LEFT JOIN dbo.ShowtimeSeat ss ON ss.ShowtimeId = st.ShowtimeId
GROUP BY st.ShowtimeId, m.Title, r.RoomName, st.StartTime, st.EndTime, st.BasePrice
ORDER BY st.StartTime;
GO

PRINT N'Đã tạo database cinema_db cùng schema và dữ liệu mẫu.';

