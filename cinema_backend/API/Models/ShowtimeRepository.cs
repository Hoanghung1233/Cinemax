
using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class ShowtimeRepository : BaseRepository
{
    public ShowtimeRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Showtime> GetShowtimes()
    {
        string sql = "SELECT * FROM Showtime";
        return connection.Query<Showtime>(sql);
    }

    public Showtime? GetShowtimes(short id)
    {
        string sql = "SELECT * FROM Showtime WHERE ShowtimeId = @Id";
        return connection.QuerySingleOrDefault<Showtime>(sql, new { id });
    }
    public bool CheckRoomAvailability(Showtime obj)
    {
        string sql = @"
            SELECT 1
            FROM Showtime
            WHERE RoomId = @RoomId
              AND StartTime < @EndTime
              AND EndTime > @StartTime
              AND ShowtimeId <> @ShowtimeId";

        int count = connection.ExecuteScalar<int>(sql, obj);
        return count == 0;
    }
    public Showtime? Add(Showtime obj)
    {
        EnsureRoomAvailable(obj);
        short id = connection.QuerySingle<short>("AddShowtime", new
        {
            MovieId = obj.MovieId,
            RoomId = obj.RoomId,
            StartTime = obj.StartTime,
            EndTime = obj.EndTime,
            BasePrice = obj.BasePrice
        }, commandType: CommandType.StoredProcedure);
        obj.ShowtimeId = id;
        return obj;
    }

    // Cập nhật suất chiếu
    public int Edit(Showtime obj)
    {
        EnsureRoomAvailable(obj);
        string sql = @"
            UPDATE Showtime
            SET MovieId = @MovieId,
                RoomId = @RoomId,
                StartTime = @StartTime,
                EndTime = @EndTime,
                BasePrice = @BasePrice
            WHERE ShowtimeId = @ShowtimeId";

        return connection.Execute(sql, obj);
    }
    private void EnsureRoomAvailable(Showtime obj)
    {
        string sql = @"
        SELECT COUNT(1)
        FROM Showtime
        WHERE RoomId = @RoomId
          AND ShowtimeId <> @ShowtimeId
          AND @StartTime < DATEADD(MINUTE, 60, EndTime)
          AND @EndTime > DATEADD(MINUTE, -60, StartTime)
    ";
        int count = connection.QuerySingle<int>(sql, new
        {
            RoomId = obj.RoomId,
            ShowtimeId = obj.ShowtimeId,
            StartTime = obj.StartTime,
            EndTime = obj.EndTime
        });
        if (count > 0)
        {
            throw new InvalidOperationException(
                "Phòng chiếu đã có lịch chiếu trong khoảng thời gian này. " +
                "Các suất chiếu phải cách nhau ít nhất 60 phút."
            );
        }
    }
    // Xóa suất chiếu
    public int Delete(short id)
    {
        return connection.Execute("DeleteShowtime", new { ShowtimeId = id }, commandType: CommandType.StoredProcedure);
    }
}