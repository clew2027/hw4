export interface Message {
    role: "user"| "model";
    content: string;
};

export interface GeminiMessage {
    role: "user"| "model";
    parts: [{ text: string}];
};

export interface Chat {
    id: string, messages: Message[];
};

