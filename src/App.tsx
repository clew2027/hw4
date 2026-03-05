import { useState, useEffect } from 'react'
import './style.css'
import type { Message, Chat } from "./types";
import { getRoomIds, createRoom, loadRoom, saveRoom } from "./api/chatApi";
import {getResponse} from "./api/gemini";
import { Routes, Route, useNavigate, useParams } from "react-router-dom";

function RoomPage({
  rooms,
  setRooms,
  setCurrentRoom,
  currentRoom,
  setError,
}: {
  rooms: string[];
  setRooms: React.Dispatch<React.SetStateAction<string[]>>;
  setCurrentRoom: (room: Chat) => void;
  currentRoom: Chat | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  const { roomId } = useParams();

  useEffect(() => {
    async function fetchRoom() {
      if (!roomId) return;

      try {
        const room = await loadRoom(roomId);
        setCurrentRoom(room);
      } catch {
        setError("Failed to load room");
      }
    }

    fetchRoom();
  }, [roomId]);

  return (
    <div className="container">
      <div className="left">
        <RoomList rooms={rooms} setCurrentRoom={setCurrentRoom} setError={setError}/>
      </div>
      <div className="right">
        {currentRoom ? (
          <ChatView
            room={currentRoom}
            setCurrentRoom={setCurrentRoom}
            setRooms={setRooms}
            setError={setError}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [rooms, setRooms] = useState<string[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Chat | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { roomId } = useParams();

  useEffect(() => {
    async function fetchRoom() {
      if (!roomId) return;

      try {
        const room = await loadRoom(roomId);
        setCurrentRoom(room);
      } catch {
        setError("Failed to load room");
      }
    }

    fetchRoom();
  }, [roomId]);
  useEffect(() => {
    async function fetchRooms() {
      setError(null);
      try {
        const ids = await getRoomIds();
        setRooms(ids);
      } catch {
        setError("failed to load room")
      } 
    }
    fetchRooms();
  }, []);

  const navigate = useNavigate();
  async function handleAddRoom() {
    setError(null);
    try {
      console.log("creating room...");
      const newRoom = await createRoom();
      console.log("new room:", newRoom);
      setCurrentRoom(newRoom);
      navigate(`/room/${newRoom.id}`); 
    } catch (err) {
      console.error(err);
      setError("Failed to create room");
    }
  }

  return (
    <>
      <h1>ChatJS</h1>
      {error && <div className="error">{error}</div>}
      <Routes>
        <Route
          path="/room/:roomId"
          element={
            <RoomPage
              rooms={rooms}
              setRooms={setRooms}
              currentRoom={currentRoom}
              setCurrentRoom={setCurrentRoom}
              setError={setError}
            />
          }
        />

        <Route
          path="/"
          element={
            <div className="container">
              <div className="left">
                <RoomList rooms={rooms} setCurrentRoom={setCurrentRoom} setError={setError}/>
                <button onClick={handleAddRoom}>Add Room</button>
              </div>
              <div className="right">
                <EmptyState />
              </div>
            </div>
          }
        />
      </Routes>
    </>
  )
}
function EmptyState() {
  return (
    <div className="emptyState">
      <h2>No chat selected</h2>
      <p>Click on a chat or create a new one to get started.</p>
    </div>
  );
}

function RoomList({ rooms, setCurrentRoom, setError }: { rooms: string[]; setCurrentRoom: (room: Chat) => void; setError: React.Dispatch<React.SetStateAction<string | null>>;}) {
  const navigate = useNavigate();
  async function handleClick(id: string) {
    try {
      const room = await loadRoom(id);
      setCurrentRoom(room);
      navigate(`/room/${id}`);
    } catch {
      setError("Failed to load room");
    }
  }

  

  return (
    <>
      <h2>Room List</h2>
      <div className="list">
        {rooms.map((room) => (
          <button key={room} onClick={() => handleClick(room)}>{room}</button>
        ))}
      </div>  
    </>
  )
}

function ChatView({
  room,
  setCurrentRoom,
  setRooms,
  setError
}: {
  room: Chat;
  setCurrentRoom: (room: Chat) => void;
  setRooms: React.Dispatch<React.SetStateAction<string[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}) {

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSend() {
    const firstMessage = (room.messages.length === 0);
    if (!input.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: input,
    }

    const updatedRoom = {
      ...room,
      messages: [...room.messages, userMessage],
    };

    setCurrentRoom(updatedRoom);
    setInput("");
    if (firstMessage) {
      setRooms(prev => [...prev, updatedRoom.id]);
    }
    try {
      await saveRoom(room.id, updatedRoom);
      setLoading(true);
    } catch {
      setError("Failed to get AI response")
    }
    

    try {
      const aiText = await getResponse(updatedRoom.messages, input);
      if (!aiText) return;
    
      const aiMessage: Message = {
        role: "model",
        content: aiText,
      };
    
      const finalRoom = {
        ...updatedRoom,
        messages: [...updatedRoom.messages, aiMessage],
      };
    
      setCurrentRoom(finalRoom);
      await saveRoom(room.id, finalRoom);
    
    } catch {
      setError("Failed to get AI response");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <h2> Room {room.id}</h2>
    <div className="messageSection">
      {room.messages.map((m, index) => (
        <MessageBubble key={index} message={m}/>
      ))}
      {loading && <div className="typing">Typing...</div>}
    </div>
    <div>
      <TextInput value = {input} onChange={setInput} onEnter={handleSend}/>
    </div>
    </>
  )
}

function MessageBubble({message}: {message: Message}) {
    return (
      <div
        className={message.role === "user" ? "userMessage" : "modelMessage"}
      >
        <span>{message.content}</span>
      </div>
    ); 
}


function TextInput({ value, onChange, onEnter }: {value: string; onChange: (value: string) => void; onEnter: () => void;}) {
  return (
    <div>
      <input 
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type a message in the chat"
      />
      <button onClick={onEnter} disabled={!value.trim()}> Send Message </button>
    </div>
  )
}