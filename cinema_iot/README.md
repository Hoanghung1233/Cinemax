# CINEMAX IoT - Room Light

## Luồng điều khiển

Admin Next.js -> `POST /api/IoT/rooms/{roomId}/light` -> ASP.NET Core MQTT client -> Mosquitto -> `virtual_device/room_light.py`.

Thiết bị nhận lệnh ở `cinemax/room/{ROOM_ID}/light/set` và phản hồi trạng thái ở `cinemax/room/{ROOM_ID}/light/status` (retained). API subscribe `cinemax/room/+/light/status`, vì vậy giao diện hiển thị trạng thái do thiết bị báo về thay vì tự giả định lệnh đã thành công.

## Cài đặt và chạy

1. Cài Mosquitto và khởi động broker ở cổng `1883`.
2. Cấu hình `Mqtt:Host` và `Mqtt:Port` trong `cinema_backend/appsettings.json` nếu broker không chạy cùng máy với API.
3. Tại thư mục `cinema_iot`, cài thư viện: `python -m pip install -r requirements.txt`.
4. Chạy một tiến trình thiết bị cho mỗi phòng, đặt `ROOM_ID` bằng `RoomId` trong SQL Server.

Windows CMD ví dụ:

```bat
set ROOM_ID=1
set MQTT_BROKER=localhost
set MQTT_PORT=1883
python virtual_device\room_light.py
```

PowerShell ví dụ:

```powershell
$env:ROOM_ID="1"
$env:MQTT_BROKER="localhost"
$env:MQTT_PORT="1883"
python .\virtual_device\room_light.py
```

Nếu API chạy trên máy khác broker, `Mqtt:Host` phải là IP/tên máy chạy Mosquitto; không dùng `localhost` trong trường hợp đó.

`room_light.py` hiện là **thiết bị ảo**: nó mô phỏng trạng thái đèn bằng biến và log terminal, sau đó gửi xác nhận MQTT. Để điều khiển bóng đèn/relay thật, cần bổ sung driver GPIO phù hợp với bo mạch và nối relay vào chân điều khiển thực tế.

Chức năng chỉ điều khiển thủ công ON/OFF từ Admin; không có tự động hóa theo lịch chiếu.
