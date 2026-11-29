# FieldOps – Field Service Management System

FieldOps is an offline-first field service management application designed to help technicians manage work orders, complete inspections, capture photos, and synchronize their work with a central backend. Supervisors can manage work orders, review inspections, and approve or reject submitted work.

The application is built as a Progressive Web App (PWA), allowing technicians to continue working when internet connectivity is unavailable.

## Features

### Technician

- Secure login using JWT authentication.
- View available work orders.
- Search and filter work orders.
- Open work order details.
- Complete inspection checklists with PASS, FAIL, and NA responses.
- Add inspection comments.
- Capture and upload inspection photos.
- Save inspections as drafts.
- Submit completed inspections for supervisor review.
- Work offline using locally stored data.
- Automatically synchronize pending changes when connectivity returns.

### Supervisor

- Secure supervisor login.
- View inspection submissions.
- Review inspection checklist responses and comments.
- View uploaded inspection photos.
- Approve or reject inspections.
- Create new work orders.
- View inspection information cached locally when offline.

### Offline-First PWA

- Installable Progressive Web App.
- Service worker-based application caching.
- Offline application shell and static asset support.
- IndexedDB storage using Dexie.
- Offline inspection drafts and photo storage.
- Automatic synchronization when the device reconnects.
- Locally cached supervisor inspection data.

## Technology Stack

### Frontend

- React 19
- JavaScript (ES Modules)
- Vite 8
- React Router 7
- Dexie 4 (IndexedDB)
- HTML5 and CSS3
- Progressive Web App (Service Worker and Web App Manifest)

### Backend

- Java 21
- Spring Boot 4.2.0
- Spring Web MVC
- Spring Data JPA
- Spring Security
- OAuth2 Resource Server (JWT authentication)
- Bean Validation
- Maven

### Database and Storage

- MySQL
- IndexedDB for local offline storage
- Local filesystem for uploaded inspection photos

## Project Structure

```text
FieldOps/
│
├── backend/
│   └── fieldops-backend/
│       └── fieldops-backend/
│           ├── src/
│           │   ├── main/
│           │   │   ├── java/com/fieldops/
│           │   │   │   ├── config/
│           │   │   │   ├── controller/
│           │   │   │   ├── dto/
│           │   │   │   ├── entity/
│           │   │   │   ├── repository/
│           │   │   │   ├── service/
│           │   │   │   └── FieldopsBackendApplication.java
│           │   │   └── resources/
│           │   │       └── application.yaml
│           │   └── test/
│           └── pom.xml
│
└── frontend/
    ├── public/
    │   ├── favicon.svg
    │   ├── icons.svg
    │   ├── manifest.json
    │   └── sw.js
    ├── scripts/
    │   └── copy-vite-manifest.mjs
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── db/
    │   ├── pages/
    │   ├── services/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## Architecture Overview

FieldOps uses a React frontend communicating with a Spring Boot REST API.

```text
             Technician / Supervisor
                       |
                       v
                React Frontend
                       |
          +------------+------------+
          |                         |
          v                         v
       REST API                 IndexedDB
          |                     (Dexie)
          v                         |
     Spring Boot                    |
          |                         |
     +----+-----+                   |
     |          |                   |
     v          v                   |
   MySQL    Photo Storage            |
     |          |                   |
     +----------+-------------------+
                |
                v
          Synchronization
```

The frontend uses IndexedDB to store offline inspection data and pending synchronization operations. When connectivity is restored, the synchronization service sends pending inspection data and photos to the backend.

## Prerequisites

Install the following before running the application:

- Java Development Kit (JDK) 21
- Maven
- Node.js and npm
- MySQL Server

## Database Setup

Create the MySQL database:

```sql
CREATE DATABASE fieldops;
```

The backend uses environment variables for database credentials and application secrets. Hibernate is configured with `ddl-auto: update` to update the database schema.

## Backend Setup

Open a terminal and navigate to the backend project directory from the repository root:

```cmd
cd backend\fieldops-backend\fieldops-backend
```

### Configure Environment Variables

The backend reads its configuration from environment variables.

For Windows CMD, set the following variables in the same terminal where you will start the backend:

```cmd
set "DB_URL=jdbc:mysql://localhost:3306/fieldops"
set "DB_USERNAME=root"
set "DB_PASSWORD=your_mysql_password"

set "JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters"

set "SUPERVISOR_NAME=FieldOps Admin"
set "SUPERVISOR_EMAIL=admin@fieldops.com"
set "SUPERVISOR_PASSWORD=your_supervisor_password"
```

Replace the example passwords and secret with your own values. Do not commit real credentials or secrets to GitHub.

The application provides these defaults:

| Variable              | Default                                |
| --------------------- | -------------------------------------- |
| `DB_URL`              | `jdbc:mysql://localhost:3306/fieldops` |
| `DB_USERNAME`         | `root`                                 |
| `DB_PASSWORD`         | No default; must be configured         |
| `JWT_SECRET`          | No default; must be configured         |
| `SUPERVISOR_NAME`     | `FieldOps Admin`                       |
| `SUPERVISOR_EMAIL`    | No default; must be configured         |
| `SUPERVISOR_PASSWORD` | No default; must be configured         |

Start the Spring Boot backend:

```cmd
mvn spring-boot:run
```

Backend base URL:

```text
http://localhost:8081
```

Keep this terminal open while running the application. Environment variables set using CMD's `set` command apply only to that terminal session.

**Note:** The bootstrap supervisor configuration initializes the supervisor account. Changing the environment variables does not automatically update the password of an account that already exists in the database.

## Frontend Setup

Open another terminal and navigate to the frontend directory from the repository root:

```cmd
cd frontend
```

Install dependencies:

```cmd
npm install
```

Start the development server:

```cmd
npm run dev
```

For a production build:

```cmd
npm run build
```

Run the production preview:

```cmd
npm run preview
```

The production preview is available at:

```text
http://localhost:4173
```

## Authentication

FieldOps uses JWT-based authentication with Spring Security.

Two roles are supported:

- `TECHNICIAN`
- `SUPERVISOR`

Passwords are stored using BCrypt password hashing.

The backend initializes a default supervisor account through its bootstrap configuration. The supervisor credentials are configurable through environment variables.

Technician accounts can be created through the supervisor-authorized technician creation endpoint.

## Application Workflow

### Technician Workflow

1. Log in using technician credentials.
2. View available work orders.
3. Select a work order.
4. Complete the inspection checklist.
5. Add comments and inspection photos.
6. Save the inspection as a draft or submit it.
7. If offline, inspection information is stored locally.
8. When connectivity returns, pending data is synchronized with the backend.

### Supervisor Workflow

1. Log in using supervisor credentials.
2. View submitted inspections.
3. Open an inspection to review its details.
4. Check checklist responses, comments, and photos.
5. Approve or reject the inspection.
6. Create new work orders when required.

## Offline Synchronization

The application uses Dexie, a wrapper around IndexedDB, to maintain local data.

When a technician performs an operation offline:

1. Inspection data is saved in IndexedDB.
2. Photos are stored locally.
3. Pending operations are maintained in a synchronization queue.
4. The application detects restored connectivity.
5. The synchronization service uploads pending inspection data and photos.
6. The supervisor can review synchronized submissions.

The service worker caches the application shell and generated frontend assets so the application can load when offline.

## Photo Uploads

Inspection photos are uploaded to the backend and stored in the configured local upload directory.

The current backend configuration limits uploads to:

- Maximum file size: 5 MB
- Maximum request size: 6 MB

## API Overview

The backend exposes REST endpoints organized around these resources:

| Resource           | Purpose                                |
| ------------------ | -------------------------------------- |
| `/api/auth`        | Login and technician creation          |
| `/api/work-orders` | Retrieve and create work orders        |
| `/api/inspections` | Save, retrieve, and review inspections |
| `/api/photos`      | Upload and retrieve inspection photos  |

All protected endpoints require JWT authentication. Role restrictions apply to supervisor-specific operations.

## Security Notes

- JWT-based stateless authentication.
- BCrypt password hashing.
- Role-based access restrictions.
- Protected backend REST endpoints.
- Configured CORS for the frontend development and preview origins.

For deployment, use environment variables or a secrets manager for database credentials and JWT secrets. Replace development credentials and configure production CORS origins and HTTPS.

## Current Project Scope

This project is designed as an offline-first field service management assignment. It demonstrates frontend/backend integration, authentication, role-based workflows, local data persistence, photo uploads, and synchronization between offline and online states.

It is a development/assignment implementation and should not be considered a production-hardened SaaS deployment.
