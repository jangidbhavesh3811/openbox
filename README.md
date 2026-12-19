<p align="center">
  <img src="assets/banner.svg" alt="OpenBox: a web-based cloud storage platform" width="100%">
</p>

# OpenBox

OpenBox is a web-based cloud storage platform, a simplified version of Google Drive or Dropbox. Users can register, upload files, organise them in nested folders, preview and download them, and share them with other users with different permission levels.


## Features

- **Accounts:** register and log in with email and password. Passwords are stored hashed (bcrypt) and sessions use JWT tokens.
- **Files:** upload (several at once, up to 10 MB each), download, rename, move and delete.
- **Folders:** create nested folders, rename, move and delete (deleting a folder also deletes everything inside it). A breadcrumb shows where you are.
- **Preview:** open images, PDFs, text and code files, video and audio inside the app without downloading them.
- **Sharing:** share a file with another registered user by email, with one of three permissions:
  - *Can view*: see and preview the file.
  - *Can download*: also download it.
  - *Can edit*: also rename it.
- **Shared with me:** a page listing everything shared with you, showing only the actions your permission allows.
- **Sidebar and settings:** a side menu with My files, Shared with me and Settings, and a storage bar that shows how much space you use.
- **Storage limit:** each user has a storage limit (1 GB by default). Uploads that would go over it are refused with a clear message.
- **Change password:** from the Settings page. Changing it logs out every other device.
- Every user only ever sees their own files and the files shared with them.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (NeonDB). File contents are stored in a `bytea` column |
| Authentication | JWT, bcryptjs |
| File uploads | Multer (memory storage) |

## Project structure

```
openbox/
├── client/                  React frontend
│   └── src/
│       ├── api/             one place that talks to the backend
│       ├── components/      reusable pieces (modals, header, breadcrumb...)
│       ├── context/         login state (AuthContext)
│       ├── pages/           Login, Register, Dashboard (file browser), SharedWithMe
│       └── utils/           formatting, preview rules, permission helpers
└── server/                  Express backend
    ├── database/schema.sql  the five tables
    ├── scripts/initDb.js    creates the tables
    └── app/
        ├── config/          database and upload settings
        ├── controllers/     what each route does
        ├── middleware/      login check (JWT) and error handling
        ├── models/          database queries
        ├── routes/          URL definitions
        ├── utils/           token helpers
        └── validators/      input checks
```

## Database

Five tables: `users`, `folders` (a folder can contain folders), `files` (holds the file contents), `file_metadata` (type, size, extension, dates) and `file_share` (who shared which file with whom, and with which permission). The full definition is in `server/database/schema.sql`.

## Getting started

### What you need

- [Node.js](https://nodejs.org) (LTS version)
- A free [NeonDB](https://neon.tech) project (or any PostgreSQL database)

### 1. Backend

```
cd server
npm install
```

Create a file named `.env` in the `server` folder (copy `.env.example`) and fill it in:

| Variable | Meaning |
|---|---|
| `PORT` | Port of the API, for example `5000` |
| `DATABASE_URL` | Your PostgreSQL connection string (from the Neon dashboard) |
| `DB_SSL` | `true` for Neon, `false` for a local PostgreSQL without SSL |
| `JWT_SECRET` | A long random sentence used to sign login tokens. Keep it secret |
| `JWT_EXPIRES_IN` | How long a login lasts, for example `1d` |
| `CLIENT_URL` | Address of the frontend, for example `http://localhost:5173` |
| `MAX_FILE_SIZE_MB` | Upload limit per file, for example `10` |
| `STORAGE_QUOTA_MB` | How much each user may store in total, for example `1024` |

Create the tables (this deletes and recreates them, so only run it on a new database):

```
npm run db:init
```

Start the API:

```
npm run dev
```

Check that it works by opening <http://localhost:5000/api/health>. It should show `{"status":"ok","database":"connected"}`.

### 2. Frontend

In a second terminal:

```
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. During development, requests to `/api` are forwarded to the backend on port 5000, so both must be running.

To try sharing you need two accounts. Use a normal window for one and a private/incognito window (or another browser) for the other, because all tabs of one browser share the same saved login.

## API overview

All routes start with `/api`. Everything except register, login and health needs the header `Authorization: Bearer <token>`.

| Area | Method and path | What it does |
|---|---|---|
| Health | `GET /health` | Checks the API and the database |
| Auth | `POST /auth/register` | Create an account |
| | `POST /auth/login` | Log in |
| | `GET /auth/me` | The logged-in user |
| | `PATCH /auth/password` | Change the password (`currentPassword`, `newPassword`) |
| Storage | `GET /storage` | Space used, the user's limit and the number of files |
| Files | `POST /files/upload` | Upload a file (form field `file`, optional `folderId`) |
| | `GET /files?folderId=` | List files in a folder (none = top level) |
| | `GET /files/:id` | File details |
| | `GET /files/:id/download` | Download |
| | `GET /files/:id/preview` | File bytes for the in-app preview |
| | `PATCH /files/:id` | Rename |
| | `PATCH /files/:id/move` | Move to another folder |
| | `DELETE /files/:id` | Delete |
| Folders | `POST /folders` | Create a folder |
| | `GET /folders?parentId=` | List folders inside a folder |
| | `GET /folders/:id` | Folder details and breadcrumb path |
| | `PATCH /folders/:id` | Rename |
| | `PATCH /folders/:id/move` | Move (never into itself or its own subfolder) |
| | `DELETE /folders/:id` | Delete with everything inside |
| Sharing (owner) | `POST /shares` | Share a file (`fileId`, `email`, `permission`) |
| | `GET /shares/sent` | Files I shared (`?fileId=` for one file) |
| | `PATCH /shares/:shareId` | Change a permission |
| | `DELETE /shares/:shareId` | Remove a share (owner or recipient) |
| Sharing (recipient) | `GET /shares/received` | Files shared with me |
| | `GET /shares/received/:fileId` | Details |
| | `GET /shares/received/:fileId/preview` | Preview (any permission) |
| | `GET /shares/received/:fileId/download` | Download (needs download or edit) |
| | `PATCH /shares/received/:fileId` | Rename (needs edit) |

## Deployment

OpenBox can run as a single web service: in production the Express server also delivers the built React app, so there is one web address and no cross-site settings. The database stays on NeonDB.

Example on [Render](https://render.com) (free web service):

| Setting | Value |
|---|---|
| Repository | this repository, branch `main`, root directory empty |
| Build command | `cd client && npm install --include=dev && npm run build && cd ../server && npm install` |
| Start command | `cd server && npm start` |
| Environment variables | `DATABASE_URL`, `DB_SSL=true`, `JWT_SECRET` (a new long random value), `JWT_EXPIRES_IN=1d`, `MAX_FILE_SIZE_MB=10`, optionally `STORAGE_QUOTA_MB` (default 1024) |

Do not set `PORT` (the host provides it). Free web services sleep after about 15 minutes without visitors, so the first request after a break can take around a minute.

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Every database query is limited to the logged-in user, so one user cannot read or change another user's files. Requests for someone else's file get "not found".
- Login errors use the same message for a wrong email and a wrong password.
- Login tokens are tied to the current password, so changing the password logs out all other devices.
- Previewed files are never run as code: HTML is shown as plain text, SVG images are shown through an image tag, and the server sends headers that stop browsers from executing them.
- The login token is kept in the browser's localStorage. That is simple and fine for a mini project; a production system would normally use secure cookies.

## Known limitations

- File size is limited to 10 MB per file, and each user to 1 GB in total (both can be changed in `.env`), because the files are stored in the database. The free NeonDB plan has about 1 GB for the whole database, shared by all users.
- Word, PowerPoint and Excel files cannot be previewed in the browser, but they can be downloaded.
- There is no "forgot password" reset or email verification yet.
- The upload shows "Uploading..." without a percentage bar.

## Developer

- Babulal Hiralal Jangid

- Babulal Hiralal Jangid
