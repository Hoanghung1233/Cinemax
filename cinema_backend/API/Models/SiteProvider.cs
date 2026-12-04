namespace cinema_backend.API.Models;


public class SiteProvider : BaseProvider
{
    public SiteProvider(IConfiguration configuration, IWebHostEnvironment environment) : base(configuration, environment)
    {
    }
    TheaterRepository? theater;
    public TheaterRepository Theater => theater ??= new TheaterRepository(Connection);
    RoomRepository? room;
    public RoomRepository Room => room ??= new RoomRepository(Connection);
    MovieRepository? movie;
    public MovieRepository Movie => movie ??= new MovieRepository(Connection, Environment);
    SeatRepository? seat;
    public SeatRepository Seat => seat ??= new SeatRepository(Connection);
    UserRepository? user;
    public UserRepository User => user ??= new UserRepository(Connection);
    OrderRepository? order;
    public OrderRepository Order => order ??= new OrderRepository(Connection);
    ShowtimeRepository? showtime;
    public ShowtimeRepository Showtime => showtime ??= new ShowtimeRepository(Connection);
    ShowtimeSeatRepository? showtimeSeat;
    public ShowtimeSeatRepository ShowtimeSeat => showtimeSeat ??= new ShowtimeSeatRepository(Connection);
    VoucherRepository? voucher;
    public VoucherRepository Voucher => voucher ??= new VoucherRepository(Connection);
    TicketRepository? ticket;
    public TicketRepository Ticket => ticket ??= new TicketRepository(Connection);
    PaymentRepository? payment;
    public PaymentRepository Payment => payment ??= new PaymentRepository(Connection);
    DashboardRepository? dashboard;
    public DashboardRepository Dashboard => dashboard ??= new DashboardRepository(Connection);
}