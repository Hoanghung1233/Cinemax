using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class ShowtimeSeatRepository : BaseRepository
{
    public ShowtimeSeatRepository(IDbConnection connection) : base(connection)
    {
    }

    // Lấy tất cả ghế của các suất chiếu
    public IEnumerable<ShowtimeSeat> GetShowtimeSeats()
    {
        string sql = "SELECT ss.*, s.SeatRow, s.SeatNumber FROM ShowtimeSeat ss LEFT JOIN Seat s ON ss.SeatId = s.SeatId";
        return connection.Query<ShowtimeSeat>(sql);
    }

    // Lấy ghế theo ID
    public ShowtimeSeat? GetShowtimeSeats(short id)
    {
        string sql = "SELECT ss.*, s.SeatRow, s.SeatNumber FROM ShowtimeSeat ss LEFT JOIN Seat s ON ss.SeatId = s.SeatId Where ShowtimeSeatId = @Id";

        return connection.QuerySingleOrDefault<ShowtimeSeat>(sql, new { id });
    }

    // Lấy danh sách ghế theo suất chiếu
    public IEnumerable<ShowtimeSeat> GetByShowtime(short id)
    {
        string sql = @"SELECT * FROM ShowtimeSeat WHERE ShowtimeId = @Id";

        return connection.Query<ShowtimeSeat>(sql, new { id });
    }
    // Thêm ghế vào suất chiếu
    // public ShowtimeSeat? Add(ShowtimeSeat obj)
    // {
    //     string sql = @"
    //         INSERT INTO ShowtimeSeat
    //             (ShowtimeId, SeatId, Price, Status, Version,
    //              LockedUntil, LockedByOrderId)
    //         VALUES
    //             (@ShowtimeId, @SeatId, @Price, @Status, @Version,
    //              @LockedUntil, @LockedByOrderId)";
    //     return connection.QuerySingleOrDefault<ShowtimeSeat>(sql, obj);
    // }

    // Thêm nhiều ghế vào suất chiếu
    public int AddRange(IEnumerable<ShowtimeSeat> seats)
    {
        string sql = @"
            INSERT INTO ShowtimeSeat
                (ShowtimeId, SeatId, Price, Status, Version)
            VALUES
                (@ShowtimeId, @SeatId, @Price, @Status, @Version)";

        return connection.Execute(sql, seats);
    }

    // Cập nhật thông tin ghế suất chiếu
    // public int Edit(ShowtimeSeat obj)
    // {
    //     string sql = @"
    //         UPDATE ShowtimeSeat
    //         SET ShowtimeId = @ShowtimeId,
    //             SeatId = @SeatId,
    //             Price = @Price,
    //             Status = @Status,
    //             Version = @Version,
    //             LockedUntil = @LockedUntil,
    //             LockedByOrderId = @LockedByOrderId
    //         WHERE ShowtimeSeatId = @ShowtimeSeatId";

    //     return connection.Execute(sql, obj);
    // }
    // Giữ ghế trong 10 phút cho đơn hàng
    public int LockSeat(short id, short orderId)
    {

        return connection.Execute("LockSeat", new { id, orderId }, commandType: CommandType.StoredProcedure);
    }

    // Trả ghế về trạng thái còn trống
    public int UnlockSeat(short id, short orderId)
    {
        return connection.Execute("UnlockSeat", new { id, orderId }, commandType: CommandType.StoredProcedure);
    }

    // Xác nhận ghế đã được đặt
    public int BookSeat(short id, short orderId)
    {
        return connection.Execute("BookSeat", new { id, orderId }, commandType: CommandType.StoredProcedure);
    }

    // Xóa ghế khỏi suất chiếu
    // public int Delete(short id)
    // {
    //     return connection.Execute(
    //         "DeleteShowtimeSeat",
    //         new { ShowtimeSeatId = id },
    //         commandType: CommandType.StoredProcedure);
    // }

    // Tự động trả lại các ghế đã hết thời gian giữ
    public int ReleaseExpiredSeats()
    {
        return connection.Execute("ReleaseExpiredSeats", commandType: CommandType.StoredProcedure);
    }
}