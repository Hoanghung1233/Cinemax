import 'package:cinemax_app/models/movie.dart';
import 'package:cinemax_app/pages/account_page.dart';
import 'package:cinemax_app/pages/home.dart';
import 'package:cinemax_app/pages/login_page.dart';
import 'package:cinemax_app/pages/movie_detail_page.dart';
import 'package:cinemax_app/pages/movie_page.dart';
import 'package:cinemax_app/pages/my_tickets_page.dart';
import 'package:cinemax_app/pages/register_page.dart';
import 'package:cinemax_app/pages/verify_email_page.dart';
import 'package:cinemax_app/pages/forgot_password_page.dart';
import 'package:cinemax_app/pages/profile_page.dart';
import 'package:cinemax_app/pages/seat_selection_page.dart';
import 'package:cinemax_app/pages/showtime_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await dotenv.load(fileName: '.env');

  runApp(const CinemaApp());
}

class CinemaApp extends StatelessWidget {
  const CinemaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'CINEMAX',

      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        scaffoldBackgroundColor: const Color(0xFFFFFFFF),

        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFE50914),
          brightness: Brightness.light,
          primary: const Color(0xFFE50914),
          secondary: const Color(0xFF111111),
          surface: const Color(0xFFFFFFFF),
        ),

        appBarTheme: const AppBarTheme(
          backgroundColor: Colors.white,
          foregroundColor: Colors.black,
          centerTitle: true,
          elevation: 0,
        ),

        bottomNavigationBarTheme: const BottomNavigationBarThemeData(
          backgroundColor: Color(0xFF111111),
          selectedItemColor: Color(0xFFE50914),
          unselectedItemColor: Colors.white70,
        ),

        inputDecorationTheme: const InputDecorationTheme(
          filled: true,
          fillColor: Color(0xFFF5F5F5),
          border: OutlineInputBorder(),
        ),
      ),

      initialRoute: '/',

      routes: {
        '/login': (context) => const LoginPage(title: 'Đăng nhập'),
        '/register': (context) =>
            const RegisterPage(title: 'Đăng ký tài khoản'),
        '/': (context) => const HomePage(),
        '/movies': (context) => const MoviePage(),
        '/movie-detail': (context) {
          final movie = ModalRoute.of(context)!.settings.arguments as Movie;
          return MovieDetailPage(movie: movie);
        },
        '/showtimes': (context) => const ShowtimePage(),
        '/account': (context) => const AccountPage(),
        '/my-tickets': (context) => const MyTicketsPage(),
        '/seats': (context) => const SeatSelectionPage(),
        '/verify-email': (context) { final email = ModalRoute.of(context)!.settings.arguments as String; return VerifyEmailPage(email: email); },
        '/forgot-password': (context) => const ForgotPasswordPage(),
        '/profile': (context) => const ProfilePage(),
      },
    );
  }
}
