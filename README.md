# School Media

A school-oriented social media platform developed for Holy Cross of Davao College (HCDC). It allows students and teachers to interact through posts, comments, likes, notifications, events, and user profiles.

## Overview

### Home Feed
![Home Feed](docs/screenshots/home-feed.png)

### User Profile
![User Profile](docs/screenshots/profile.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

## Tech Stack

**Frontend**

- React, TypeScript, Vite
- Tailwind CSS
- React Router
- Axios

**Backend**

- C#
- ASP.NET Core Web API (.NET 10)
- Entity Framework Core
- SQL Server
- JWT Authentication

**Cloud Services**

- Azure App Service
- Azure Static Web Apps
- Azure SQL Database
- Azure Blob Storage
- GitHub Actions

## Features

- User registration and login
- Student and Teacher accounts
- Admin approval for newly registered accounts
- Create posts, comments, and likes
- Notifications and user profiles
- Explore content and view events
- Upload post images and profile pictures
- Admin dashboard for:
  - User approvals
  - Reports management
  - Events management
  - Academic program management
  - Audit logs

## Project Structure

```text
school-media/
├── api/                  # ASP.NET Core Web API
│   ├── Controllers/
│   ├── Data/
│   ├── DTOs/
│   ├── Models/
│   ├── Services/
│   └── Migrations/
│
├── app/                  # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── routes/
│       └── services/
│
└── .github/
    └── workflows/        # Azure deployment workflow
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/symonn-ang/school-media.git
cd school-media
```

### 2. Run the backend

Configure the database connection, JWT settings, and Azure Storage connection using User Secrets or local configuration.

Apply database migrations:

```bash
dotnet ef database update
```

Run the API through Visual Studio or:

```bash
dotnet run
```

### 3. Run the frontend

```bash
cd app
npm install
```

Create `.env.local`:

```env
VITE_API_BASE_URL=https://localhost:7192/api
```

Start the development server:

```bash
npm run dev
```

## Azure Deployment

The project is deployed using separate Azure services:

| Component     | Azure Service         |
| ------------- | --------------------- |
| Frontend      | Azure Static Web Apps |
| Backend       | Azure App Service     |
| Database      | Azure SQL Database    |
| Image Storage | Azure Blob Storage    |
| CI/CD         | GitHub Actions        |

**Live Application:**
[https://gentle-rock-06e837000.3.azurestaticapps.net/](https://gentle-rock-06e837000.3.azurestaticapps.net/)

**Backend API:**
[https://school-social-api-2026-gkhedyd4a8h0epbt.eastasia-01.azurewebsites.net/](https://school-social-api-2026-gkhedyd4a8h0epbt.eastasia-01.azurewebsites.net/)

## Notes

- Public registration is limited to Student and Teacher accounts.
- Newly registered accounts require administrator approval.
- Admin accounts are created separately.
- Sensitive credentials and connection strings should never be committed to the repository.

---

**Developed as an academic project for Holy Cross of Davao College.**