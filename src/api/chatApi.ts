//stores and loads rooms/messages
import type { Chat } from "../types";

const apiKey = "eyJhbGciOiJIUzI1NiJ9.eyJwZW5ua2V5IjoiY2xldzI3IiwiaWF0IjoxNzcxOTgwMzA0LCJpc3MiOiJlZHU6dXBlbm46c2VhczpjaXMxOTYyIiwiYXVkIjoiZWR1OnVwZW5uOnNlYXM6Y2lzMTk2MiIsImV4cCI6MTc3NzE2NDMwNH0.NIvcCtMJaRrILT5dECELPunZaMxbwQowYDENf8TCEJE";
const Base_URL = "https://chat.cis1962.esinx.net/api";


export async function getRoomIds(): Promise<string[]> {
  const response = await fetch(`${Base_URL}/chat`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
  });
    
  if (!response.ok) {
    throw new Error("Failed to fetch room IDs");
  }
    
  const data = await response.json();
  return data
}

export async function createRoom(): Promise<Chat>  {
  const response = await fetch(`${Base_URL}/chat`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    }
  });

  if (!response.ok) {
    const text = await response.text();
    console.log(text);
    throw new Error("Failed to create room");
  }

  const data = await response.json();
  console.log(data);
  return {
    id: data.id,
    messages: data.messages
  };
}

export async function loadRoom(id: string): Promise<Chat> {
  const response = await fetch(`${Base_URL}/chat/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
  });

  if (!response.ok) {
    throw new Error("failed to load room");
  }

  const data = await response.json();
  return {
    id: data.id,
    messages: data.messages
  }
}

export async function saveRoom(id: string, chat: Chat): Promise<Chat> {
  console.log(JSON.stringify(chat));
  console.log(id);
  const response = await fetch(`${Base_URL}/chat/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(chat),
  });

  if (!response.ok) {
    throw new Error("failed to save room");
  }

  const data = await response.json();
  return {
    id: data.id,
    messages: data.messages
  }
}