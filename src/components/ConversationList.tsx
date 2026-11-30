import React from "react";

export interface Message {
  id: string;
  sender: "user" | "host";
  message: string;
}

export interface Conversation {
  host_id: string; // ✅ always string
  host_name: string;
  avatarUrl: string;
  messages: Message[];
}

interface ConversationListProps {
  conversations: Conversation[];
  activeChatId: string | null;
  onSelectConversation: (hostId: string) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activeChatId,
  onSelectConversation,
}) => {
  return (
    <div className="-mt-[70px] pb-0 h-screen">
      <h2 className="p-4 font-bold text-xl border-b border-pink-600">
        Messages
      </h2>
      <ul>
        {conversations.map((conv) => (
          <li
            key={conv.host_id}
            className={`flex items-center gap-3 p-3 cursor-pointer rounded-lg shadow-sm transition
              ${
                conv.host_id === activeChatId
                  ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white shadow-md"
                  : "text-gray-300 hover:bg-white/10"
              }
            `}
            onClick={() => onSelectConversation(conv.host_id)}
          >
            <img
              src={conv.avatarUrl}
              alt={conv.host_name}
              className="w-12 h-12 rounded-full object-cover border-2 border-transparent hover:border-pink-400"
            />
            <div>
              <div className="font-semibold">{conv.host_name}</div>
              <div className="text-sm text-gray-400 truncate max-w-[150px]">
                {conv.messages[conv.messages.length - 1]?.message || ""}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ConversationList;
