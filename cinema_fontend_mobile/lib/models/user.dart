class User {
  final String? userId;
  final String email;
  final String phone;
  final String? password;
  final String surname;
  final String givenName;
  final String role;
  final DateTime? createdAt;
  final bool isEmailVerified;
  User({this.userId,required this.email,this.phone='',this.password,required this.surname,required this.givenName,this.role='Member',this.createdAt,this.isEmailVerified=false});
  factory User.fromMap(Map<String,dynamic> map)=>User(
    userId:map['userId']?.toString()??map['UserId']?.toString(),
    email:map['email']?.toString()??map['Email']?.toString()??'',
    phone:map['phone']?.toString()??map['Phone']?.toString()??'',
    password:map['password']?.toString()??map['Password']?.toString(),
    surname:map['surname']?.toString()??map['Surname']?.toString()??'',
    givenName:map['givenName']?.toString()??map['GivenName']?.toString()??'',
    role:map['role']?.toString()??map['Role']?.toString()??'Member',
    createdAt:DateTime.tryParse(map['createdAt']?.toString()??map['CreatedAt']?.toString()??map['createAt']?.toString()??''),
    isEmailVerified:map['isEmailVerified']==true||map['IsEmailVerified']==true,
  );
  Map<String,dynamic> toMap()=>{'email':email,'phone':phone,'password':password,'surname':surname,'givenName':givenName};
}
