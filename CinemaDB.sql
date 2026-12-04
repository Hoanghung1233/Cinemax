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