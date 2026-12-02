# Cashlog Server

REST API for the Cashlog daily-wage tracking app.

Built with Node.js, Express, MongoDB Atlas, and Mongoose.

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Copy the environment template:

   ```powershell
   copy .env.example .env
   ```

3. Edit `.env` with your own values:

   ```text
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/cashlog?retryWrites=true&w=majority
   DB_NAME=cashlog
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=*
   ```

   Never commit the real `.env` file.

4. Run the server:

   ```powershell
   npm run dev
   ```

   Or for production-style start:

   ```powershell
   npm start
   ```

5. Check health:

   ```text
   GET http://localhost:5000/health
   ```

## Deploy to Render (free)

This project includes `render.yaml` for a Render Blueprint.

### 1. Push this folder to GitHub

Render deploys from a Git repository. From `cashlog-server`:

```powershell
git init
git add .
git commit -m "Prepare Cashlog API for Render"
git branch -M main
```

Create an empty GitHub repository, then connect it:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/cashlog-server.git
git push -u origin main
```

Never commit `.env`. It is already ignored.

### 2. Allow Render to reach MongoDB Atlas

In MongoDB Atlas:

1. Open **Network Access**
2. Add an IP access entry of `0.0.0.0/0`

Render free services do not provide fixed outbound IP addresses, so Atlas must
allow Render's connections. Use a strong, unique database password.

### 3. Create the Render service

1. Sign in to [Render](https://render.com)
2. Choose **New → Blueprint**
3. Connect the GitHub repository
4. Apply `render.yaml`

Render will use:

```text
Build command: npm ci --omit=dev
Start command: npm start
Health check:  /health
Plan:          free
```

During setup, provide:

```text
MONGODB_URI=your MongoDB Atlas connection string
```

`JWT_SECRET` is generated automatically by Render. `DB_NAME`, `JWT_EXPIRES_IN`,
and `CORS_ORIGIN` are defined in `render.yaml`.

### 4. Test the deployed API

```text
https://YOUR-SERVICE.onrender.com/health
```

Expected response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "cashlog-server"
  }
}
```

### 5. Point Flutter at Render

Build or run the app with the Render HTTPS URL:

```powershell
flutter run --dart-define=API_BASE_URL=https://YOUR-SERVICE.onrender.com
```

For a release APK:

```powershell
flutter build apk --release --dart-define=API_BASE_URL=https://YOUR-SERVICE.onrender.com
```

Render free services spin down after inactivity. The first request after a pause
can take around 30–60 seconds while the service starts again.

## Response shape

Successful responses:

```json
{
  "success": true,
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "message": "Something went wrong."
  }
}
```

## Authentication

All protected routes require:

```text
Authorization: Bearer <token>
```

Tokens are returned by `register` and `login`.

## Endpoints

### Auth

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Create account |
| `POST` | `/api/auth/login` | No | Sign in |
| `GET` | `/api/auth/me` | Yes | Get signed-in user |

Register body:

```json
{
  "name": "Unni",
  "email": "unni@example.com",
  "password": "at-least-4-characters",
  "dailyWage": 800
}
```

Login body:

```json
{
  "email": "unni@example.com",
  "password": "at-least-4-characters"
}
```

### Profile

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | Yes | Get profile |
| `PATCH` | `/api/profile/wage` | Yes | Update daily wage |

Wage body:

```json
{
  "dailyWage": 900
}
```

### Workdays

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/workdays` | Yes | List workdays |
| `POST` | `/api/workdays` | Yes | Add a workday |
| `DELETE` | `/api/workdays/:date` | Yes | Remove a workday |

Add body:

```json
{
  "date": "2026-12-01",
  "wage": 800
}
```

`wage` is optional. If omitted, the user's current daily wage is used.

### Advances

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/advances` | Yes | List advances |
| `POST` | `/api/advances` | Yes | Add an advance |
| `DELETE` | `/api/advances/:id` | Yes | Remove an advance |

Add body:

```json
{
  "amount": 3000,
  "note": "Cash advance",
  "date": "2026-12-01"
}
```

`note` and `date` are optional.

### Summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/summary` | Yes | Overall plus current-month summary |
| `GET` | `/api/summary?month=2026-12` | Yes | Overall plus selected-month summary |

Example response:

```json
{
  "success": true,
  "data": {
    "totalDays": 20,
    "totalSalary": 16000,
    "totalAdvance": 3000,
    "remaining": 13000,
    "monthDays": 20,
    "monthSalary": 16000,
    "month": "2026-12"
  }
}
```

## Notes

- Dates use `YYYY-MM-DD`.
- Months use `YYYY-MM`.
- Money values are integers in rupees.
- Passwords are hashed with bcrypt.
- No demo seed data is included; create accounts through `/api/auth/register`.
