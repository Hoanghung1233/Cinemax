using System.Data;
using Dapper;

namespace cinema_backend.API.Models;

public class MovieRepository : BaseRepository
{
    public MovieRepository(IDbConnection connection, IWebHostEnvironment environment) : base(connection)
    {
        this.environment = environment;
    }
    public IEnumerable<Movie> GetMovies()
    {
        string sql = "SELECT * FROM Movie ";
        return connection.Query<Movie>(sql);
    }
    public Movie? GetMovies(short id)
    {
        string sql = "SELECT * FROM Movie WHERE MovieId = @Id";
        return connection.QuerySingleOrDefault<Movie>(sql, new { id });
    }
    public int Add(Movie obj)
    {
        string sql = @"
        INSERT INTO Movie
            (Title, DurationMin, AgeRating, ReleaseDate, PosterUrl, BannerUrl,Description, status, )
        VALUES
            (
                @Title, @DurationMin, @AgeRating, @ReleaseDate, @PosterUrl, @BannerUrl,@Description
                CASE
                    WHEN @ReleaseDate IS NULL THEN NULL
                    WHEN CAST(@ReleaseDate AS DATE) > CAST(GETDATE() AS DATE)
                        THEN N'Phim Sắp Chiếu'
                    ELSE N'Phim Đang Chiếu'
                END
            )";
        return connection.Execute(sql, obj);
    }
    public int Edit(Movie obj)
    {
        string sql = @"
        UPDATE Movie
        SET
            Title = @Title,
            DurationMin = @DurationMin,
            AgeRating = @AgeRating,
            ReleaseDate = @ReleaseDate,
            PosterUrl = @PosterUrl,
            BannerUrl = @BannerUrl,
            Description = @Description,
            status = CASE
                WHEN @ReleaseDate IS NULL THEN NULL
                WHEN CAST(@ReleaseDate AS DATE) > CAST(GETDATE() AS DATE)
                    THEN N'Phim Sắp Chiếu'
                ELSE N'Phim Đang Chiếu'
            END
        WHERE MovieId = @MovieId";
        return connection.Execute(sql, obj);
    }
    public int Delete(short id)
    {
        return connection.Execute("DeleteMovie", new { MovieId = id }, commandType: CommandType.StoredProcedure);
    }
    private readonly IWebHostEnvironment environment;

    public async Task<string> UploadImage(IFormFile file, string folder)
    {
        if (file == null || file.Length == 0)
            throw new Exception("Vui lòng chọn ảnh.");

        if (folder != "posters" && folder != "banners")
            throw new Exception("Thư mục ảnh không hợp lệ.");

        string extension = Path.GetExtension(file.FileName).ToLower();

        string[] allowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };

        if (!allowedExtensions.Contains(extension))
            throw new Exception("Chỉ chấp nhận ảnh JPG, JPEG, PNG, WEBP.");

        if (file.Length > 10 * 1024 * 1024)
            throw new Exception("Ảnh không được vượt quá 10MB.");

        string webRoot = environment.WebRootPath
            ?? Path.Combine(environment.ContentRootPath, "wwwroot");

        string path = Path.Combine(
            webRoot,
            "uploads",
            "movies",
            folder
        );

        Directory.CreateDirectory(path);

        string fileName = Guid.NewGuid() + extension;
        string filePath = Path.Combine(path, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        return $"/uploads/movies/{folder}/{fileName}";
    }
}