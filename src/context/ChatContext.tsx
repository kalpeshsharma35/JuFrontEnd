import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";

export type CallStatus = "ringing" | "picked" | "missed";

export type FakeMessage = {
  id: string | number;
  message: string;
  type: "text" | "image" | "video" | "audio" | "video_call" | "audio_call";
  sender: "host" | "user";
  media_url?: string;
  call_status?: CallStatus;
};

export type FakeMessageGroup = {
  host_id: number;
  host_name: string;
  avatarUrl: string;
  messages: FakeMessage[];
};

type ChatContextType = {
  conversations: FakeMessageGroup[];
  setConversations: React.Dispatch<React.SetStateAction<FakeMessageGroup[]>>;
  appendFakeMessage: (
    hostId: number,
    newMsg: FakeMessage,
    hostName?: string,
    hostImage?: string
  ) => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
  userId: string; // Logged-in user ID
}

export const ChatProvider = ({ children, userId }: ChatProviderProps) => {
  const [conversations, setConversations] = useState<FakeMessageGroup[]>(() => {
    try {
      const saved = localStorage.getItem(`chat_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.error("Failed to load conversations from localStorage:", err);
      return [];
    }
  });

  // Save to localStorage whenever conversations change
  useEffect(() => {
    try {
      localStorage.setItem(`chat_${userId}`, JSON.stringify(conversations));
    } catch (err) {
      console.error("Failed to save conversations to localStorage:", err);
    }
  }, [conversations, userId]);

  const appendFakeMessage = (
    hostId: number,
    newMsg: FakeMessage,
    hostName?: string,
    hostImage?: string
  ) => {
    if (!newMsg || !hostId) {
      console.warn("appendFakeMessage called with invalid parameters", { hostId, newMsg });
      return;
    }

    setConversations((prev) => {
      const normalizedHostId = Number(hostId);
      const index = prev.findIndex((c) => c.host_id === normalizedHostId);

      let updatedConversations: FakeMessageGroup[];

      if (index !== -1) {
        // Add message to existing conversation
        updatedConversations = prev.map((conv, i) =>
          i === index
            ? {
                ...conv,
                messages: [
                  ...conv.messages,
                  {
                    ...newMsg,
                    id: newMsg.id.toString(),
                    sender: newMsg.sender === "user" || newMsg.sender === "host" ? newMsg.sender : "host",
                    type: newMsg.type || "text",
                  },
                ],
              }
            : conv
        );
      } else {
        // Create a new conversation for this host
        const newConversation: FakeMessageGroup = {
          host_id: normalizedHostId,
          host_name: hostName || `Host ${hostId}`,
          avatarUrl: hostImage || "/default-avatar.png",
          messages: [
            {
              ...newMsg,
              id: newMsg.id.toString(),
              sender: newMsg.sender === "user" || newMsg.sender === "host" ? newMsg.sender : "host",
              type: newMsg.type || "text",
            },
          ],
        };
        updatedConversations = [...prev, newConversation];
      }

      return updatedConversations;
    });
  };

  return (
    <ChatContext.Provider value={{ conversations, setConversations, appendFakeMessage }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
