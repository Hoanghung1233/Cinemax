# CINEMAX integrated account functions

This package includes your CINEMAX source plus account/authentication integration changes. Flutter is customer-only: there are **no admin/member-management screens or role-change controls in Flutter**. Admin member management exists only on the Next.js web admin.

## Functions included
- Register account, OTP email verification (6-digit code, 5 minutes), resend OTP with 60-second cooldown.
- Login using email/password; only verified accounts can log in.
- Forgot password / OTP / reset password.
- JWT authentication and role-based API authorization.
- Profile view and update (surname, given name, phone).
- Admin website member list, detail API, and role assignment.

## Backend startup
1. Open `cinema_backend` in Visual Studio or run `dotnet restore` and `dotnet run`.
2. Check `appsettings.json`: SQL connection key is `CinemaDb`, database is `CinemaDb`.
3. Configure SMTP in appsettings (recommended use user secrets/environment variables; do not commit real passwords):
   - `Email:Address`
   - `Email:Password` (Gmail app password)
   - Host smtp.gmail.com, port 587
4. For an existing database, run `Database/CINEMAX_AuthProfile_Migration.sql`. It adds `IsEmailVerified`, `UpdatedAt`, and `EmailOtp` without deleting existing cinema data.
5. For a brand-new database, use the root `CinemaDB.sql` script. It now includes auth fields/OTP table.

## Frontend
- Website `.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:5051` (match the backend launch URL).
- From `cinema-nextjs-frontend`: `npm install`, then `npm run dev`.
- New website routes: `/verify-email`, `/forgot-password`, `/reset-password`, `/profile`, `/admin/members`.

## Flutter
- Flutter `.env` `API_URL` should include the API root, e.g. `http://10.0.2.2:5051/api` for Android emulator. On a physical phone, replace with the computer LAN IP; on Windows/web use a reachable address.
- New routes: `/verify-email`, `/forgot-password`, `/profile`.
- Flutter intentionally has no Admin dashboard, role management, or member listing.

## Security notes
- The API assigns `Member` role at registration; it ignores any client-supplied role.
- OTP hashes are stored, not raw OTP. OTP is one-time and expires after five minutes; attempts are limited to five and resend cooldown is 60 seconds.
- Admin APIs require a valid JWT with the Admin role.
- Set a strong production JWT secret and move SMTP secrets out of tracked config.

## Validation status
This environment did not have .NET SDK or Flutter SDK available, so `dotnet build`, Flutter analyze/build, and live SMTP/SQL tests were not run. Please run those locally before treating the integration as production-ready.

## Admin CSV import/export
- Admin-only page: `/admin/import-export`.
- Import movies from CSV with columns `Title,DurationMin,AgeRating,ReleaseDate,PosterUrl,BannerUrl,Description`.
- Import seats from CSV with columns `RoomId,SeatRow,SeatNumber,SeatType`. `RoomId` must already exist; `SeatType` accepts `STANDARD`, `VIP`, or `COUPLE`.
- The import API validates required columns, values, existing movie titles, room IDs, and duplicate seat positions. It uses a SQL transaction and rolls back the entire import if any validation/database error occurs.
- The page provides downloadable CSV templates. Export is limited to Dashboard: overview totals, seven-day revenue, and the five latest orders.

## Admin IoT room-light control
- Admin-only page: `/admin/iot`.
- The ASP.NET Core API connects to Mosquitto using `Mqtt:Host` and `Mqtt:Port` in `cinema_backend/appsettings.json` (default `localhost:1883`).
- Room commands use `cinemax/room/{RoomId}/light/set`; device acknowledgements use `cinemax/room/{RoomId}/light/status`.
- Run a device process for each room using `ROOM_ID` set to the room's SQL `RoomId`. Instructions are in `cinema_iot/README.md`.
- The supplied `room_light.py` is a virtual device: it simulates the light state and publishes MQTT acknowledgements. Actual relay/GPIO control requires wiring and a hardware-specific driver.
- Control is manual only; no showtime-based lighting automation is included.
