using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class TheaterRepository : BaseRepository
{
    public TheaterRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Theater> GetTheaters()
    {
        return connection.Query<Theater>("SELECT * FROM Theater");
    }
    public Theater? GetTheater(short id)
    {
        string sql = "SELECT * FROM Theater WHERE TheaterId = @TheaterId";
        return connection.QuerySingleOrDefault<Theater>(sql, new{id});
    }
    public IEnumerable<Theater> Add(Theater obj)
    {
        string sql= "INSERT INTO Theater(TheaterName, Location, Phone) VALUES (@TheaterName, @Location, @Phone)";
        return connection.Query<Theater>(sql, obj);
    }
    public int Edit(Theater obj)
    {
        string sql = "UPDATE Theater SET TheaterName = @TheaterName, Location = @Location, Phone = @Phone WHERE TheaterId = @TheaterId";
        return connection.Execute(sql, obj);
    }
    public int Delete(short id)
    {
        return connection.Execute("DeleteTheater", new{TheaterId = id}, commandType: CommandType.StoredProcedure);
    }
}