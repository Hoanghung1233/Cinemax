using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Hosting;

namespace cinema_backend.API.Models;

public abstract class BaseProvider : IDisposable
{
    IDbConnection? connection;
    IConfiguration configuration;

    protected IWebHostEnvironment Environment { get; }

    public BaseProvider(
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        this.configuration = configuration;
        Environment = environment;
    }

    protected IDbConnection Connection => connection
        ??= new SqlConnection(configuration.GetConnectionString("CinemaDb"));

    public void Dispose()
    {
        connection?.Dispose();
    }
}