from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import uuid
from datetime import datetime
import json
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="QuickPoll API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory database (replace with a real database in production)
db = {
    "polls": {},
    "votes": {},
    "likes": {}
}

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            del self.active_connections[client_id]

    async def broadcast(self, message: dict):
        for connection in self.active_connections.values():
            try:
                await connection.send_json(message)
            except Exception as e:
                print(f"Error broadcasting message: {e}")

manager = ConnectionManager()

# Models
class PollOption(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str

class PollCreate(BaseModel):
    question: str
    options: List[PollOption]

class Poll(PollCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    likes: int = 0

class Vote(BaseModel):
    poll_id: str
    option_id: str
    user_id: str  # In a real app, this would come from authentication

# API Endpoints
@app.post("/polls/", response_model=Poll)
async def create_poll(poll: PollCreate):
    poll_id = str(uuid.uuid4())
    new_poll = Poll(**poll.dict())
    new_poll.id = poll_id
    db["polls"][poll_id] = new_poll.dict()
    return new_poll

@app.get("/polls/", response_model=List[Poll])
async def list_polls():
    return list(db["polls"].values())

@app.get("/polls/{poll_id}", response_model=Poll)
async def get_poll(poll_id: str):
    if poll_id not in db["polls"]:
        raise HTTPException(status_code=404, detail="Poll not found")
    return db["polls"][poll_id]

@app.post("/polls/{poll_id}/vote")
async def vote(poll_id: str, vote: Vote):
    if poll_id not in db["polls"]:
        raise HTTPException(status_code=404, detail="Poll not found")
    
    poll = db["polls"][poll_id]
    option_ids = [option["id"] for option in poll["options"]]
    
    if vote.option_id not in option_ids:
        raise HTTPException(status_code=400, detail="Invalid option")
    
    # Store the vote
    vote_id = f"{poll_id}:{vote.user_id}"
    db["votes"][vote_id] = {"poll_id": poll_id, "option_id": vote.option_id, "user_id": vote.user_id}
    
    # Broadcast the update
    await manager.broadcast({
        "type": "vote_update",
        "poll_id": poll_id,
        "option_id": vote.option_id,
        "user_id": vote.user_id
    })
    
    return {"status": "success", "message": "Vote recorded"}

@app.post("/polls/{poll_id}/like")
async def like_poll(poll_id: str, user_id: str):
    if poll_id not in db["polls"]:
        raise HTTPException(status_code=404, detail="Poll not found")
    
    like_id = f"{poll_id}:{user_id}"
    if like_id not in db["likes"]:
        db["likes"][like_id] = True
        db["polls"][poll_id]["likes"] = db["polls"][poll_id].get("likes", 0) + 1
        
        # Broadcast the update
        await manager.broadcast({
            "type": "like_update",
            "poll_id": poll_id,
            "likes": db["polls"][poll_id]["likes"]
        })
        
        return {"status": "success", "message": "Poll liked", "likes": db["polls"][poll_id]["likes"]}
    
    return {"status": "success", "message": "Already liked", "likes": db["polls"][poll_id]["likes"]}

# WebSocket endpoint
@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket, client_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming messages if needed
    except WebSocketDisconnect:
        manager.disconnect(client_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
