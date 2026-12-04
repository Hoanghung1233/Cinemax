using System.Data;

namespace cinema_backend.API.Models;

public abstract class BaseRepository{
    protected IDbConnection connection;

    public BaseRepository (IDbConnection connection)
    {
        this.connection = connection;
    }
}