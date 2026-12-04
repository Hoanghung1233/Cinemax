using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class SeatRepository : BaseRepository
{
    public SeatRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Seat> GetSeats()
    {
        string sql = "SELECT Seat.*,Room.RoomName FROM Seat INNER JOIN Room ON Seat.RoomId = Room.RoomId ";
        return connection.Query<Seat>(sql);
    }
    public Seat? GetSeats(short id)
    {
        string sql = "SELECT Seat.*,Room.RoomName FROM Seat INNER JOIN Room ON Seat.RoomId = Room.RoomId WHERE SeatId = @Id";
        return connection.QuerySingleOrDefault<Seat>(sql, new { id });
    }
    public IEnumerable<Seat> Add(Seat obj)
    {
        string sql = "INSERT INTO Seat(SeatRow, SeatNumber, SeatType) VALUES (@SeatRow, @SeatNumber, @SeatType)";
        return connection.Query<Seat>(sql, new { obj });
    }
    public int Edit(Seat obj)
    {
        string sql = "UPDATE Seat SET SeatRow = @SeatRow, SeatNumber = @SeatNumber, SeatType = @SeatType WHERE SeatId = @SeatId";
        return connection.Execute(sql, obj);
    }
    public int Delete(short id)
    {
        return connection.Execute("DeleteSeat", new { SeatId = id }, commandType: CommandType.StoredProcedure);
    }
}