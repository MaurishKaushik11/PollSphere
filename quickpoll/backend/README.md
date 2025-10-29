# QuickPoll Backend

This is the backend service for the QuickPoll application, built with FastAPI and WebSockets for real-time updates.

## Features

- Create polls with multiple options
- Vote on polls
- Like polls
- Real-time updates using WebSockets
- RESTful API endpoints

## Prerequisites

- Python 3.8+
- pip (Python package manager)

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quickpoll/backend
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## Running the Server

```bash
uvicorn main:app --reload
```

The server will start at `http://localhost:8000`

## API Documentation

Once the server is running, you can access the interactive API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Endpoints

### Polls
- `POST /polls/` - Create a new poll
- `GET /polls/` - List all polls
- `GET /polls/{poll_id}` - Get a specific poll
- `POST /polls/{poll_id}/vote` - Vote on a poll
- `POST /polls/{poll_id}/like` - Like a poll

### WebSocket
- `ws://localhost:8000/ws/{client_id}` - WebSocket endpoint for real-time updates

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```
# Server
HOST=0.0.0.0
PORT=8000

# CORS (if needed in production)
# CORS_ORIGINS=http://localhost:3000,http://localhost:8000
```

## Deployment

For production deployment, consider using:
- Gunicorn with Uvicorn workers
- A production-grade ASGI server like Hypercorn or Daphne
- Environment variables for configuration
- A proper database (PostgreSQL, MySQL, etc.) instead of the in-memory database

## License

MIT
