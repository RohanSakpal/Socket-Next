'use client'
import ChatForm from "./components/ChatForm";
import { useState } from "react";
import ChatMessage from "./components/ChatMessage";
import { socket } from "../lib/socketClient";
import { useEffect } from "react";

export default function Home() {
  const [room, setRoom] = useState<string>('');
  const [joined, setJoined] = useState<boolean>(false);
  const [messages, setMessages] = useState<{ sender: string, message: string }[]>([]);
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    socket.on("message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("user_joined", (message) => {
      setMessages((prev) => [...prev, { sender: "system", message }]);
    });

    return () => {
      socket.off("user_joined");
      socket.off("message");
    }
  }, []);

  const handleSend = (message: string) => {
    const data = {room, message, sender: userName}
    setMessages((prev) => [...prev, data]);
    socket.emit("message", room, message, userName);
    
  }

  const handleJoinRoom = () => {
    if (!room || !userName) return;
    socket.emit("join_room", room, userName);
    setJoined(true);
  }
  return (
    <div className="flex mt-24 justify-center w-full">
      {!joined ? (
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-center">Join Room</h2>
          <input type="text" placeholder="Enter Your Username"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-64 px-4 py-2 rounded-lg border" />
          <input type="text" placeholder="Enter Room Name"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-64 px-4 py-2 rounded-lg border" />
          <button onClick={handleJoinRoom}
            className="px-4 py-2 text-white bg-blue-500 rounded-lg cursor-pointer">
            Join Room
          </button>
        </div>
      ) : (
        <div className="w-full max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold">Room: {room}</h1>
          <div className="h-[500px] overflow-y-auto p-4 mb-4 bg-gray-200 rounded-lg">
            {messages.map((msg, index) => (
              <ChatMessage
                key={index}
                sender={msg.sender}
                message={msg.message}
                isOwnMessage={msg.sender === userName} />
            ))}
          </div>
          <ChatForm onSend={handleSend} />
        </div>
      )}

    </div>
  );
}
