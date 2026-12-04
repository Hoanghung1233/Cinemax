# CINEMAX Frontend

Frontend CINEMAX được xây dựng bằng Next.js 15, TypeScript, Bootstrap 5, Sass/SCSS và Lucide React. Giao diện giữ phong cách template gốc: nền tối, điểm nhấn đỏ, banner điện ảnh và thẻ phim.

## Cài đặt

Yêu cầu Node.js 20 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

## Cấu hình Backend

Trong `.env.local`, cấu hình địa chỉ ASP.NET Core Web API:

```env
API_URL=http://localhost:5051
```

Thay `5051` bằng port thực tế của backend. `next.config.ts` dùng rewrite `/api/*` để chuyển request từ frontend đến backend.

## Công nghệ

- Next.js 15 App Router + TypeScript
- React Client Components (`"use client"`) cho trang có state, event, form và gọi API
- Bootstrap 5 cho grid, responsive, form và utility
- Sass/SCSS (`src/app/globals.scss`) cho theme CINEMAX
- Axios cho HTTP API
- Lucide React cho icon

## Các trang

- `/` Trang chủ, tải danh sách phim từ API
- `/movies` Danh sách và tìm kiếm phim
- `/movies/[id]` Chi tiết phim
- `/theaters` Hệ thống rạp
- `/booking?movieId=1` Đặt vé, chọn suất và ghế
- `/login`, `/register` Đăng nhập và đăng ký
- `/account` Lịch sử vé
- `/admin` Khu vực quản trị và các module

## API đang được frontend sử dụng

Các đường dẫn được cấu hình trong `src/lib/axios.ts`. Cần đối chiếu lại với route thực tế của ASP.NET Core:

- `GET /api/movie`
- `GET /api/movie/{id}`
- `GET /api/theater`
- `GET /api/showtime/movie/{movieId}`
- `GET /api/seat/showtime/{showtimeId}`
- `POST /api/booking`
- `POST /api/auth/login`
- `POST /api/auth/register`

Payload đặt vé hiện gửi `{ showtimeId, seatIds }`. Nếu DTO backend khác, chỉnh payload trong `src/app/booking/page.tsx`.

## Build

```bash
npm run build
npm start
```

Lệnh `npm run lint` chạy kiểm tra TypeScript (`tsc --noEmit`).
