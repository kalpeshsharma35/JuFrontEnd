import { useNavigate } from "react-router-dom";
import { useChat } from "@/context/ChatContext";
import ConversationList from "@/components/ConversationList";

const MessagesListPage = () => {
  const { conversations } = useChat();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f005c] via-[#5b0060] to-[#870160] text-white">
      <ConversationList
        conversations={conversations.map((c) => ({
          ...c,
          host_id: String(c.host_id),
        }))}
        activeChatId={null}
        onSelectConversation={(id) => navigate(`/messages/${id}`)}
      />
    </div>
  );
};

export default MessagesListPage;
