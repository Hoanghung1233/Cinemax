namespace cinema_backend.API.Models;

    public class Theater
    {
        public short TheaterId{get; set;} 
        public string TheaterName{ get; set;} = null!;
        public string Location{get; set;} = null!;
        public string? Phone{get; set;} 
    }
    

