# Medicine Reminder Application

A MERN Stack-based Medicine Reminder Application that helps users manage their medicine schedules, track taken medicines, and receive in-app reminders.

## Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing using bcrypt
- Add, View, Edit and Delete Medicines
- Medicine Reminder Popup
- Due Now, Upcoming and Missed Status
- Mark Medicines as Taken
- Calendar View
- Medicine History
- User-specific Medicine Management
- Responsive Dashboard

## Technologies Used

**Frontend**
- React.js
- React Router DOM
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt

## Project Structure

```text
Medicine-Reminder-App/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Medicine-Reminder-App
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/medicines` | Add medicine |
| GET | `/api/medicines` | Get all medicines |
| GET | `/api/medicines/:id` | Get one medicine |
| PUT | `/api/medicines/:id` | Update medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |
| PATCH | `/api/medicines/:id/taken` | Mark as taken |

Medicine endpoints require JWT authentication.

## AI Assistance

AI tools were used during development for:

1. Backend API implementation and debugging.
2. React component development and error correction.
3. Dashboard UI styling and responsive design.

**Verification:** Generated code was reviewed, integrated, and tested in the local application.

## Environment Variables

- `PORT` – Backend server port.
- `MONGO_URI` – MongoDB connection string.
- `JWT_SECRET` – JWT signing secret.

**Security:** Never upload `.env` files or sensitive credentials to GitHub.

## Project Status

Core application features and local testing completed.

## Author

Lakshmi Priya J K