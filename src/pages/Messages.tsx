import React, { useEffect, useRef, useState } from "react";
import { useChat } from "../context/ChatContext";
import ChatWindow from "@/components/ChatWindow";
import ConversationList from "@/components/ConversationList";
import { useParams, useNavigate } from "react-router-dom";
import { FLIRTY_KEYWORDS, trackFlirtyInteraction } from "@/components/utils/fakeInteractionEngine";
// import {
//   trackFlirtyInteraction,
//   FLIRTY_KEYWORDS,
// } from "@/utils/fakeInteractionEngine";

export interface Message {
  id: string;
  sender: "user" | "host";
  message: string;
}

export interface Conversation {
  host_id: string; // ✅ keep everything as string
  host_name: string;
  avatarUrl: string;
  messages: Message[];
}

const MessagesPage = () => {
  const { conversations, appendFakeMessage } = useChat();
  const { hostId } = useParams<{ hostId: string }>(); // ✅ always string
  const navigate = useNavigate();

  const [inputMessage, setInputMessage] = useState("");
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // ✅ pick activeChat by matching string IDs
  const activeChat =
    conversations
      .map((c) => ({ ...c, host_id: String(c.host_id) }))
      .find((c) => c.host_id === String(hostId)) || null;

  // ✅ if no hostId in URL, default to first conversation
  useEffect(() => {
    if (!hostId && conversations.length > 0) {
      navigate(`/messages/${conversations[0].host_id}`, { replace: true });
      setShowChatOnMobile(true);
    }
  }, [hostId, conversations, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, hostId, isTyping]);

  const sendMessage = () => {
    console.log("Sending message:", inputMessage);
    if (!inputMessage.trim() || !activeChat) return;

    console.log(
      "Appending fake message to chat:",
      Number(activeChat.host_id),
      {
        id: Date.now().toString(),
        sender: "user",
        message: inputMessage.trim(),
        type: "text", // ✅ required field
      },
      activeChat.host_name,
      activeChat.avatarUrl
    );
    appendFakeMessage(
      Number(activeChat.host_id),
      {
        id: Date.now().toString(),
        sender: "user",
        message: inputMessage.trim(),
        type: "text", // ✅ required field
      },
      activeChat.host_name,
      activeChat.avatarUrl
    );

    // ✅ Check if message is flirty
    if (FLIRTY_KEYWORDS.test(inputMessage)) {
      trackFlirtyInteraction(
        Number(activeChat.host_id),
        activeChat.host_name,
        activeChat.avatarUrl,
        "message",
        inputMessage.trim()
      );
    }
    setInputMessage("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f005c] via-[#5b0060] to-[#870160] text-white relative flex md:flex-row">
      {/* Sidebar */}
      <div
        className={`fixed inset-0 z-20 transform transition-transform md:static md:w-72 md:block
          ${showChatOnMobile ? "-translate-x-full" : "translate-x-0"}
        `}
      >
        <ConversationList
          conversations={conversations.map((c) => ({
            ...c,
            host_id: String(c.host_id),
          }))}
          activeChatId={hostId || null}
          onSelectConversation={(id) => {
            navigate(`/messages/${id}`);
            setShowChatOnMobile(true);
          }}
        />
      </div>

      {/* Chat */}
      <div
        className={`flex-1 fixed inset-0 z-30 transform transition-transform md:static md:translate-x-0
          ${showChatOnMobile ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <ChatWindow
          activeChat={activeChat}
          isTyping={isTyping}
          inputMessage={inputMessage}
          setInputMessage={setInputMessage}
          sendMessage={sendMessage}
          onInputKeyPress={(e) => e.key === "Enter" && sendMessage()}
          messagesEndRef={messagesEndRef}
          onBack={() => setShowChatOnMobile(false)}
        />
      </div>
    </div>
  );
};

export default MessagesPage;
