
using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class VoucherRepository : BaseRepository
{
    public VoucherRepository(IDbConnection connection) : base(connection)
    {
    }
    public IEnumerable<Voucher> GetVouchers()
    {
        string sql = "SELECT * FROM Voucher";
        return connection.Query<Voucher>(sql);
    }
    public Voucher? GetVoucher(short id)
    {
        string sql = "SELECT * FROM Voucher WHERE VoucherId = @Id";

        return connection.QuerySingleOrDefault<Voucher>( sql, new {id});
    }
    public Voucher? GetByCode(string code)
    {
        string sql = "SELECT * FROM Voucher WHERE Code = @Code";

        return connection.QuerySingleOrDefault<Voucher>(sql, new {code});
    }
    public int Add(Voucher obj)
    {
        string sql = @"
            INSERT INTO Voucher
                (Code, DiscountPercent, DiscountAmount, MinOrderVal, ExpiredAt)
            VALUES
                (@Code, @DiscountPercent, @DiscountAmount, @MinOrderVal, @ExpiredAt)";
        return connection.Execute(sql, obj);
    }
    public int Edit(Voucher obj)
    {
        string sql = @"
            UPDATE Voucher
            SET Code = @Code,
                DiscountPercent = @DiscountPercent,
                DiscountAmount = @DiscountAmount,
                MinOrderVal = @MinOrderVal,
                ExpiredAt = @ExpiredAt
            WHERE VoucherId = @VoucherId";
        return connection.Execute(sql, obj);
    }
    public int Delete(short id)
    {
        string sql = @"
            DELETE FROM Voucher
            WHERE VoucherId = @Id";
        return connection.Execute(sql, new {id});
    }
    public Voucher? CheckVoucher(string code, decimal total)
    {
        string sql = @"
            SELECT *
            FROM Voucher
            WHERE Code = @Code
              AND (ExpiredAt IS NULL OR ExpiredAt > SYSDATETIME())
              AND (MinOrderVal IS NULL OR @Total >= MinOrderVal)";
        return connection.QuerySingleOrDefault<Voucher>( sql, new{code, total});
    }
    public decimal CalculateDiscount(Voucher obj, decimal total)
    {
        if (obj.DiscountPercent.HasValue)
        {
            return total * obj.DiscountPercent.Value / 100;
        }
        if (obj.DiscountAmount.HasValue)
        {
            return Math.Min(obj.DiscountAmount.Value, total);
        }
        return 0;
    }
}
