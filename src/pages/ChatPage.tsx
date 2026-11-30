import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useChat } from "@/context/ChatContext";
import ChatWindow from "@/components/ChatWindow";
import {
  FLIRTY_KEYWORDS,
  trackFlirtyInteraction,
} from "@/components/utils/fakeInteractionEngine";

const ChatPage = () => {
  const { hostId } = useParams<{ hostId: string }>();
  const { conversations, appendFakeMessage } = useChat();

  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeChat =
    conversations
      .map((c) => ({ ...c, host_id: String(c.host_id) }))
      .find((c) => c.host_id === String(hostId)) || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat, isTyping]);

  const sendMessage = () => {
    if (!inputMessage.trim() || !activeChat) return;

    appendFakeMessage(
      Number(activeChat.host_id),
      {
        id: Date.now().toString(),
        sender: "user",
        message: inputMessage.trim(),
        type: "text",
      },
      activeChat.host_name,
      activeChat.avatarUrl
    );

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
    <div className="min-h-screen bg-gradient-to-br from-[#1f005c] via-[#5b0060] to-[#870160] text-white">
      <ChatWindow
        activeChat={activeChat}
        isTyping={isTyping}
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        sendMessage={sendMessage}
        onInputKeyPress={(e) => e.key === "Enter" && sendMessage()}
        messagesEndRef={messagesEndRef}
        onBack={() => history.back()}
      />
    </div>
  );
};

export default ChatPage;
