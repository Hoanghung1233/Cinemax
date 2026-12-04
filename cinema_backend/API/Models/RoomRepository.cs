using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class RoomRepository : BaseRepository
{
    public RoomRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Room> GetRooms()
    {
        string sql = "SELECT * FROM Room ";
        return connection.Query<Room>(sql);
    }
    public Room? GetRooms(short id)
    {
        string sql = "SELECT * FROM Room WHERE RoomId = @RoomId";
        return connection.QuerySingleOrDefault<Room>(sql, new{id});
    }
    public IEnumerable<Room> Add(Room obj)
    {
        string sql = "INSERT INTO Room(RoomName, TotalSeats) VALUES (@RoomName, @TotalSeats)";
        return connection.Query<Room>(sql, new{obj});
    }
    public int Edit(Room obj)
    {
        string sql = "UPDATE Room SET RoomName = @RoomName, TotalSeats=@TotalSeats WHERE RoomId = @RoomId";
        return connection.Execute(sql, obj);
    }
    public int Delete(short id)
    {
        return connection.Execute("DeleteRoom", new{RoomId = id}, commandType: CommandType.StoredProcedure);
    }
}