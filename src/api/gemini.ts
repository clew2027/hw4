//generates assistant responses
import type { GeminiMessage, Message } from "../types";
import { GoogleGenAI } from "@google/genai";
const apiKey = "AIzaSyBMprSPW_sSwvV_ZbARxY6Ftww8fC_fvfc";
const ai = new GoogleGenAI({apiKey});


function contentToParts(m: Message) {
  const r: GeminiMessage = {
    role: m.role,
    parts: [{text: m.content}],
  };
  return r;
}


export async function getResponse(h: Message[], newMessage: string) {
  const geminiHistory = h.map((i) => contentToParts(i));
  
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    history: geminiHistory,
  });


  const response1 = await chat.sendMessage({
    message: `${newMessage}`,
  });
  console.log("Chat response:", response1.text);
  return response1.text;
  //add to history in react
}
