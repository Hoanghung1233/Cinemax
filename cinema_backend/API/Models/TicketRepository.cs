
using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class TicketRepository : BaseRepository
{
    public TicketRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Ticket> GetTickets()
    {
        string sql = "SELECT * FROM Ticket";
        return connection.Query<Ticket>(sql);
    }
    public Ticket? GetTicket(short id)
    {
        string sql = "SELECT * FROM Ticket WHERE TicketId = @id";
        return connection.QuerySingleOrDefault<Ticket>(sql, new { id });
    }
    public IEnumerable<Ticket> GetByOrder(short orderId)
    {
        string sql = "SELECT * FROM Ticket WHERE OrderId = @orderId";
        return connection.Query<Ticket>(sql, new { orderId });
    }
    public Ticket? GetByQRCode(string qrCode)
    {
        string sql = "SELECT * FROM Ticket WHERE QrCode = @qrCode";
        return connection.QuerySingleOrDefault<Ticket>(sql, new { qrCode });
    }
    public int CheckIn(string qrCode)
    {
        if (string.IsNullOrWhiteSpace(qrCode))
            return 0;
        string sql = @"
            UPDATE Ticket
            SET Status = 'USED',
                CheckingAt = SYSDATETIME()
            WHERE QrCode = @qrCode
              AND Status = 'VALID'";
        return connection.Execute(sql, new { qrCode });
    }
}
