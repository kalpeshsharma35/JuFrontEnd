import React from "react";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export interface Message {
  id: string;
  sender: "user" | "host";
  message: string;
}

export interface Conversation {
  host_id: string;
  host_name: string;
  avatarUrl: string;
  messages: Message[];
}

interface ChatWindowProps {
  activeChat: Conversation | null;
  isTyping: boolean;
  inputMessage: string;
  setInputMessage: (message: string) => void;
  sendMessage: () => void;
  onInputKeyPress: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  onBack: () => void;
}

const FOOTER_HEIGHT = 72; // ✅ must match app footer height

const ChatWindow: React.FC<ChatWindowProps> = ({
  activeChat,
  isTyping,
  inputMessage,
  setInputMessage,
  sendMessage,
  onInputKeyPress,
  messagesEndRef,
  onBack,
}) => {
  const { guard } = useAuthGuard(); // ✅ GLOBAL AUTH GUARD

  return (
    <div className="flex flex-col h-[100dvh] bg-transparent relative">
      {/* ================= HEADER ================= */}

      {/* Mobile Header */}
      <div className="md:hidden flex items-center gap-3 p-3 border-b border-pink-600 bg-black/60 sticky top-0 z-30">
        <button
          onClick={onBack}
          className="text-pink-400 font-bold hover:text-pink-300 transition"
        >
          ←
        </button>
        <div className="font-semibold text-lg truncate">
          {activeChat?.host_name || "Messages"}
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block p-4 border-b border-pink-600 font-semibold text-lg bg-black/40 sticky top-0 z-30">
        {activeChat?.host_name || "Select a chat"}
      </div>

      {/* ================= MESSAGES ================= */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        style={{
          paddingBottom: `${FOOTER_HEIGHT + 80}px`, // ✅ space for input + footer
        }}
      >
        {activeChat?.messages.map((msg) => {
          const isUser = msg.sender === "user";

          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2 rounded-xl shadow break-words ${
                  isUser
                    ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-br-none"
                    : "bg-black/60 text-gray-300 rounded-bl-none"
                }`}
              >
                {msg.message}
              </div>
            </div>
          );
        })}

        {isTyping && activeChat && (
          <div className="flex justify-start">
            <div className="bg-black/60 text-gray-300 px-4 py-2 rounded-xl rounded-bl-none">
              {activeChat.host_name} is typing...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ================= INPUT ================= */}
      {activeChat && (
        <div
          className="
      sticky bottom-[72px] z-40
      px-3 py-3
      border-t border-pink-600
      flex items-center gap-2
      bg-black/90 backdrop-blur
      md:bottom-0
    "
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                guard(sendMessage);
              }
            }}
            placeholder="Type a message..."
            className="
        flex-1 bg-black/50
        rounded-full px-4 py-2
        text-white outline-none
        placeholder:text-pink-300
        focus:ring-2 focus:ring-pink-500
      "
          />

          <button
            onClick={() => guard(sendMessage)}
            className="
        bg-gradient-to-r from-pink-500 to-orange-400
        px-4 py-2 rounded-full
        hover:brightness-110 transition
        shadow-md text-white font-semibold
      "
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatWindow;
