# QuickPoll - Real-Time Opinion Polling Platform

A full-stack application that allows users to create polls, vote on them, and see live updates as others interact with the polls.

## Features

- Create polls with multiple options
- Vote on existing polls
- Like polls
- Real-time updates using WebSockets
- Responsive design that works on all devices
- Clean and modern UI built with shadcn/ui

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- WebSocket for real-time updates

### Backend
- FastAPI
- Python 3.8+
- WebSockets for real-time communication
- SQLite (for development, can be easily switched to PostgreSQL)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Git

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   ```bash
   # On Windows
   python -m venv venv
   .\venv\Scripts\activate
   
   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the backend server:
   ```bash
   uvicorn main:app --reload
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. In a new terminal, navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## Project Structure

```
quickpoll/
├── backend/               # FastAPI backend
│   ├── main.py           # Main application file
│   ├── requirements.txt  # Python dependencies
│   └── README.md         # Backend documentation
├── frontend/             # Next.js frontend
│   ├── src/
│   │   ├── app/         # Next.js app directory
│   │   ├── components/   # Reusable UI components
│   │   └── lib/         # Utility functions
│   ├── public/          # Static files
│   └── package.json     # Frontend dependencies
└── README.md            # Project documentation
```

## API Endpoints

### Polls
- `GET /polls/` - List all polls
- `POST /polls/` - Create a new poll
- `GET /polls/{poll_id}` - Get a specific poll
- `POST /polls/{poll_id}/vote` - Vote on a poll
- `POST /polls/{poll_id}/like` - Like a poll

### WebSocket
- `ws://localhost:8000/ws/{client_id}` - WebSocket endpoint for real-time updates

## Environment Variables

### Backend
Create a `.env` file in the `backend` directory:

```env
# Server
HOST=0.0.0.0
PORT=8000

# CORS (if needed in production)
# CORS_ORIGINS=http://localhost:3000
```

## Deployment

### Backend
For production deployment, consider using:
- Gunicorn with Uvicorn workers
- PostgreSQL or MySQL instead of SQLite
- Environment variables for configuration
- A production-grade ASGI server like Hypercorn or Daphne

### Frontend
For production deployment:
1. Build the application:
   ```bash
   npm run build
   ```
2. Deploy the output in the `.next` directory to a static file server or use Vercel/Netlify.

## License

MIT
