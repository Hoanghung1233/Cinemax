using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class OrderRepository : BaseRepository
{
    public OrderRepository(IDbConnection connection) : base(connection)
    {
    }

    // Lấy tất cả đơn hàng
    public IEnumerable<Order> GetOrders()
    {
        string sql = @"
        SELECT
            o.*,
            CONCAT(u.Surname, ' ', u.GivenName) AS UserName,
            p.PaymentId,
            p.Provider,
            p.ProviderTransactionId,
            p.Status AS PaymentStatus,
            p.Amount AS PaymentAmount
        FROM Orders o
        INNER JOIN Users u ON o.UserId = u.UserId
        OUTER APPLY
        (
            SELECT TOP 1
                PaymentId,
                Provider,
                ProviderTransactionId,
                Status,
                Amount
            FROM Payment
            WHERE OrderId = o.OrderId
            ORDER BY CreatedAt DESC, PaymentId DESC
        ) p
        ORDER BY o.CreatedAt DESC";

        return connection.Query<Order>(sql);
    }

    // Lấy đơn hàng theo ID
    public Order? GetOrders(short id)
    {
        string sql = "SELECT o.*, CONCAT(u.Surname,' ',u.GivenName) AS UserName  FROM Orders o INNER JOIN Users u ON o.UserId = u.UserI WHERE OrderId = @Id";
        return connection.QuerySingleOrDefault<Order>(
            sql, new { id });
    }

    // Lấy đơn hàng theo người dùng
    public IEnumerable<Order> GetByUser(string id)
    {
        string sql = @"
            SELECT *
            FROM Orders
            WHERE UserId = @UserId
            ORDER BY CreatedAt DESC";

        return connection.Query<Order>(sql, new { UserId = id });
    }
    public IEnumerable<dynamic> GetOrderDetail(short id)
    {
        string sql = @"
        SELECT
            -- Phim
            m.Title AS MovieTitle,
            m.PosterUrl,

            -- Suất chiếu
            st.StartTime,
            st.EndTime,

            -- Rạp và phòng
            th.TheaterName,
            th.Location AS TheaterLocation,
            r.RoomName,

            -- Ghế
            ss.ShowtimeSeatId,
            s.SeatRow,
            s.SeatNumber,
            s.SeatType,
            ss.Price AS SeatPrice,

            -- Vé
            t.TicketId,
            t.QrCode

        FROM Orders o
        INNER JOIN Ticket t ON o.OrderId = t.OrderId
        INNER JOIN ShowtimeSeat ss ON t.ShowtimeSeatId = ss.ShowtimeSeatId
        INNER JOIN Seat s ON ss.SeatId = s.SeatId
        INNER JOIN Showtime st ON ss.ShowtimeId = st.ShowtimeId
        INNER JOIN Movie m ON st.MovieId = m.MovieId
        INNER JOIN Room r ON st.RoomId = r.RoomId
        INNER JOIN Theater th ON r.TheaterId = th.TheaterId

        WHERE o.OrderId = @Id
        ORDER BY t.TicketId";

        return connection.Query(sql, new { Id = id });
    }

    public Order? Add(Order obj)
    {
        string sql = @"
        INSERT INTO Orders
            (UserId, VoucherId, TotalAmount, PaymentMethod, Status, ExpiresAt)
        OUTPUT INSERTED.*
        VALUES
            (@UserId, @VoucherId, @TotalAmount, @PaymentMethod, @Status, DATEADD(MINUTE, 10, SYSDATETIME()))";

        return connection.QuerySingleOrDefault<Order>(sql, obj);
    }
    public int Edit(Order obj)
    {
        string sql = @"
            UPDATE Orders
            SET UserId = @UserId,
                VoucherId = @VoucherId,
                TotalAmount = @TotalAmount,
                PaymentMethod = @PaymentMethod,
                Status = @Status,
                ExpiresAt = @ExpiresAt
            WHERE OrderId = @OrderId";
        return connection.Execute(sql, obj);
    }

    // Cập nhật trạng thái đơn hàng
    public int UpdateStatus(short id, string status)
    {
        string sql = @" UPDATE Orders SET Status = @Status WHERE OrderId = @Id";
        return connection.Execute(sql, new { id, status });
    }

    // Hủy đơn hàng
    public int Cancel(short id)
    {
        string sql = @"
            UPDATE Orders
            SET Status = 'CANCELLED'
            WHERE OrderId = @Id
              AND Status = 'PENDING'";
        return connection.Execute(sql, new { id });
    }
    // Xóa đơn hàng
    public int Delete(short id)
    {
        return connection.Execute("DeleteOrder", new { OrderId = id }, commandType: CommandType.StoredProcedure);
    }
}