import 'package:cinemax_app/widgets/bottom_navbar.dart';
import 'package:flutter/material.dart';

import '../helpers/session_helper.dart';
import '../repositories/user_repository.dart';

class AccountPage extends StatefulWidget {
  const AccountPage({super.key});

  @override
  State<AccountPage> createState() => _AccountPageState();
}

class _AccountPageState extends State<AccountPage> {
  static const Color primaryRed = Color(0xFFE50914);
  static const Color backgroundColor = Color(0xFFF5F5F5);

  late Future<bool> _loginStatus;

  String fullName = '';
  String email = '';
  String phone = '';
  bool profileLoading = false;

  @override
  void initState() {
    super.initState();
    _loginStatus = SessionHelper.isLoggedIn();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    if (!await SessionHelper.isLoggedIn()) return;
    setState(() => profileLoading = true);
    try {
      final user = await UserRepository.getProfile();
      if (!mounted) return;
      setState(() { fullName = '${user.surname} ${user.givenName}'.trim(); email = user.email; phone = user.phone; });
    } catch (e) { debugPrint('Account profile load: $e'); }
    finally { if (mounted) setState(() => profileLoading = false); }
  }

  // Kiểm tra lại trạng thái đăng nhập.
  Future<void> _refreshLoginStatus() async {
    final status = SessionHelper.isLoggedIn();

    setState(() {
      _loginStatus = status;
    });

    await status;
    if (await status) await _loadProfile();
  }

  // Giao diện khi chưa đăng nhập.
  Widget _buildLoginRequired() {
    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: const Text(
          'Tài khoản',
          style: TextStyle(fontWeight: FontWeight.bold, color: Colors.black),
        ),
        centerTitle: true,
        backgroundColor: Colors.white,
        elevation: 0,
      ),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(28),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 105,
                height: 105,
                decoration: BoxDecoration(
                  color: primaryRed.withValues(alpha: 0.08),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.person_outline,
                  size: 58,
                  color: primaryRed,
                ),
              ),
              const SizedBox(height: 24),
              const Text(
                'Bạn chưa đăng nhập!',
                style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 10),
              const Text(
                'Đăng nhập tài khoản CINEMAX để xem thông tin cá nhân, '
                'quản lý vé và sử dụng các tiện ích.',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Colors.black54,
                  height: 1.5,
                  fontSize: 14,
                ),
              ),
              const SizedBox(height: 28),

              // Nút đăng nhập.
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton(
                  onPressed: () async {
                    await Navigator.pushNamed(context, '/login');

                    if (!mounted) return;

                    await _refreshLoginStatus();
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: primaryRed,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    'Đăng nhập',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                ),
              ),

              const SizedBox(height: 12),

              // Nút đăng ký.
              TextButton(
                onPressed: () async {
                  await Navigator.pushNamed(context, '/register');

                  if (!mounted) return;

                  await _refreshLoginStatus();
                },
                child: const Text(
                  'Chưa có tài khoản? Đăng ký ngay',
                  style: TextStyle(
                    color: primaryRed,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showEditProfile() {
    Navigator.pushNamed(context, '/profile').then((_) => _loadProfile());
  }

  // Một dòng thông tin cá nhân.
  Widget _infoItem(IconData icon, String title, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 13),
      child: Row(
        children: [
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              color: primaryRed.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: primaryRed, size: 21),
          ),
          const SizedBox(width: 13),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
                const SizedBox(height: 4),
                Text(
                  value.isEmpty ? 'Chưa cập nhật' : value,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: Colors.black87,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Một mục tiện ích.
  Widget _menuItem(
    IconData icon,
    String title,
    VoidCallback onTap, {
    Color color = Colors.black87,
  }) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: Icon(icon, color: color),
      title: Text(
        title,
        style: TextStyle(fontWeight: FontWeight.w600, color: color),
      ),
      trailing: const Icon(Icons.chevron_right, color: Colors.grey),
      onTap: onTap,
    );
  }

  // Xác nhận đăng xuất.
  void _showLogoutDialog() {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          title: const Text('Đăng xuất'),
          content: const Text('Bạn có chắc chắn muốn đăng xuất khỏi CINEMAX?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(dialogContext);
              },
              child: const Text('Hủy'),
            ),
            TextButton(
              onPressed: () async {
                Navigator.pop(dialogContext);

                // Xóa token và UserId.
                await SessionHelper.logout();

                if (!mounted) return;

                setState(() {
                  _loginStatus = Future<bool>.value(false);
                });
              },
              child: const Text(
                'Đăng xuất',
                style: TextStyle(color: primaryRed),
              ),
            ),
          ],
        );
      },
    );
  }

  // Giao diện tài khoản khi đã đăng nhập.
  Widget _buildAccountContent() {
    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: const Text(
          'Tài khoản',
          style: TextStyle(fontWeight: FontWeight.bold, color: Colors.black),
        ),
        centerTitle: true,
        backgroundColor: Colors.white,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // Thẻ thông tin người dùng.
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFFE50914), Color(0xFF9D0008)],
                ),
                borderRadius: BorderRadius.circular(18),
              ),
              child: Column(
                children: [
                  Container(
                    width: 85,
                    height: 85,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white70, width: 3),
                    ),
                    child: const Icon(
                      Icons.person,
                      size: 50,
                      color: primaryRed,
                    ),
                  ),
                  const SizedBox(height: 12),

                  Text(
                    fullName,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                    ),
                  ),

                  const SizedBox(height: 5),

                  Text(
                    email,
                    style: const TextStyle(color: Colors.white70, fontSize: 13),
                  ),

                  const SizedBox(height: 16),

                  OutlinedButton.icon(
                    onPressed: _showEditProfile,
                    icon: const Icon(Icons.edit, size: 17),
                    label: const Text('Chỉnh sửa thông tin'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 18),

            // Thông tin cá nhân.
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'THÔNG TIN CÁ NHÂN',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      color: primaryRed,
                    ),
                  ),

                  const SizedBox(height: 10),

                  _infoItem(Icons.person_outline, 'Họ và tên', fullName),

                  const Divider(height: 1),

                  _infoItem(Icons.email_outlined, 'Email', email),

                  const Divider(height: 1),

                  _infoItem(Icons.phone_outlined, 'Số điện thoại', phone),

                  const Divider(height: 1),

                ],
              ),
            ),

            const SizedBox(height: 18),

            // Tiện ích tài khoản.
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'TIỆN ÍCH',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      color: primaryRed,
                    ),
                  ),

                  const SizedBox(height: 8),

                  // Vé của tôi.
                  _menuItem(
                    Icons.confirmation_number_outlined,
                    'Vé của tôi',
                    () {
                      Navigator.pushNamed(context, '/my-tickets');
                    },
                  ),

                  const Divider(height: 1),

                  // Đổi mật khẩu.
                  _menuItem(Icons.lock_outline, 'Quên / đặt lại mật khẩu', () {
                    Navigator.pushNamed(context, '/forgot-password');
                  }),

                  const Divider(height: 1),

                  // Trợ giúp.
                  _menuItem(Icons.help_outline, 'Trợ giúp', () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Trung tâm trợ giúp CINEMAX.'),
                      ),
                    );
                  }),

                  const Divider(height: 1),

                  // Đăng xuất.
                  _menuItem(
                    Icons.logout,
                    'Đăng xuất',
                    _showLogoutDialog,
                    color: primaryRed,
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            const Text(
              'CINEMAX',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: Colors.grey,
                letterSpacing: 3,
              ),
            ),

            const SizedBox(height: 5),

            const Text(
              'Phiên bản 1.0.0',
              style: TextStyle(color: Colors.grey, fontSize: 11),
            ),

            const SizedBox(height: 20),
          ],
        ),
      ),
      bottomNavigationBar: BottomNavBar(currentIndex: 0, onTap: _onItemTapped),
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<bool>(
      future: _loginStatus,
      builder: (context, snapshot) {
        // Đang kiểm tra đăng nhập.
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            backgroundColor: Colors.white,
            body: Center(child: CircularProgressIndicator(color: primaryRed)),
          );
        }

        // Chưa đăng nhập hoặc không đọc được trạng thái.
        if (snapshot.hasError || snapshot.data != true) {
          return _buildLoginRequired();
        }

        // Đã đăng nhập.
        return _buildAccountContent();
      },
    );
  }

  void _onItemTapped(int index) {
    switch (index) {
      case 0:
        Navigator.pushReplacementNamed(context, '/');
        break;
      case 1:
        Navigator.pushReplacementNamed(context, '/movies');
        break;
      case 2:
        Navigator.pushReplacementNamed(context, '/showtimes');
        break;
      case 3:
        break;
    }
  }
}
