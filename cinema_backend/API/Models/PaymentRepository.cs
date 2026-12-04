
using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class PaymentRepository : BaseRepository
{
    public PaymentRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Payment> GetPayments()
    {
        string sql = "SELECT * FROM Payment";
        return connection.Query<Payment>(sql);
    }
    public Payment? GetPayment(short id)
    {
        string sql = " SELECT * FROM Payment WHERE PaymentId = @Id";
        return connection.QuerySingleOrDefault<Payment>(sql, new { id });
    }
    public IEnumerable<Payment> GetByOrder(short orderId)
    {
        string sql = " SELECT * FROM Payment WHERE OrderId = @OrderId ORDER BY CreatedAt DESC";
        return connection.Query<Payment>(sql, new { orderId });
    }
    public Payment? GetByTransaction(string providerTransactionId)
    {
        string sql = " SELECT * FROM Payment WHERE ProviderTransactionId = @ProviderTransactionId";
        return connection.QuerySingleOrDefault<Payment>(sql, new { providerTransactionId });
    }
    public Payment? Add(Payment obj)
    {
        string sql = @"
            INSERT INTO Payment
                (OrderId, Provider, ProviderTransactionId, Amount, Status, PaidAt, ResponsePayload)
            OUTPUT INSERTED.*
            VALUES
                (@OrderId, @Provider, @ProviderTransactionId, @Amount, @Status, @PaidAt, @ResponsePayload)";

        return connection.QuerySingleOrDefault<Payment>(sql, obj);
    }
    public int Edit(Payment obj)
    {
        string sql = @"
            UPDATE Payment
            SET Provider = @Provider,
                ProviderTransactionId = @ProviderTransactionId,
                Amount = @Amount,
                ResponsePayload = @ResponsePayload
            WHERE PaymentId = @PaymentId
              AND Status = 'PENDING'";
        return connection.Execute(sql, obj);
    }
    // Cập nhật trạng thái giao dịch
    public int UpdateStatus(short id, string status)
    {
        string sql = @"
            UPDATE Payment
            SET Status = @Status,
                PaidAt = CASE
                    WHEN @Status = 'SUCCESS' THEN SYSDATETIME()
                    ELSE PaidAt
                END
            WHERE PaymentId = @Id";
        return connection.Execute(sql, new { id, status });
    }
    public IEnumerable<Ticket> ConfirmPayment(short id, string transactionId)
    {
        return connection.Query<Ticket>("ConfirmPayment",
            new { Id = id, TransactionId = transactionId }, commandType: CommandType.StoredProcedure).ToList();
    }
    public int Delete(short id)
    {
        string sql = @" DELETE FROM Payment WHERE PaymentId = @Id AND Status = 'PENDING'";
        return connection.Execute(sql, new { id });
    }
}
