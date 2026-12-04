import '../helpers/api_helper.dart';
import '../helpers/session_helper.dart';
import '../models/user.dart';
import '../models/login_response.dart';

class UserRepository {
  static Future<dynamic> register(User user) => ApiHelper.post('/Auth/register', user.toMap(), authenticated: false);
  static Future<dynamic> resendOtp(String email) => ApiHelper.post('/Auth/resend-otp', {'email': email}, authenticated: false);
  static Future<LoginResponse> verifyEmail({required String email, required String otp}) async {
    final response = await ApiHelper.post('/Auth/verify-email', {'email': email, 'otp': otp}, authenticated: false);
    if (response is! Map) throw Exception('Dữ liệu xác minh không hợp lệ');
    final result=LoginResponse.fromMap(Map<String,dynamic>.from(response));
    if(result.success){if(result.token==null||result.userId==null)throw Exception('Backend thiếu Token hoặc UserId');await SessionHelper.saveToken(result.token!);await SessionHelper.saveUserId(result.userId!);}
    return result;
  }
  static Future<LoginResponse> login({required String email, required String password}) async {
    final response=await ApiHelper.post('/Auth/login',{'email':email,'password':password},authenticated:false);
    if(response is! Map)throw Exception('Dữ liệu đăng nhập không hợp lệ');
    final result=LoginResponse.fromMap(Map<String,dynamic>.from(response));
    if(result.success){if(result.token==null||result.userId==null)throw Exception('Backend thiếu Token hoặc UserId');await SessionHelper.saveToken(result.token!);await SessionHelper.saveUserId(result.userId!);}
    return result;
  }
  static Future<dynamic> forgotPassword(String email)=>ApiHelper.post('/Auth/forgot-password',{'email':email},authenticated:false);
  static Future<dynamic> resetPassword({required String email,required String otp,required String newPassword})=>ApiHelper.post('/Auth/reset-password',{'email':email,'otp':otp,'newPassword':newPassword},authenticated:false);
  static Future<User> getProfile() async {final data=await ApiHelper.get('/User/profile');if(data is! Map)throw Exception('Dữ liệu hồ sơ không hợp lệ');return User.fromMap(Map<String,dynamic>.from(data));}
  static Future<dynamic> updateProfile({required String surname,required String givenName,required String phone})=>ApiHelper.put('/User/profile',{'surname':surname,'givenName':givenName,'phone':phone});
  static Future<void> logout()=>SessionHelper.logout();
  static Future<bool> isLoggedIn()=>SessionHelper.isLoggedIn();
}
