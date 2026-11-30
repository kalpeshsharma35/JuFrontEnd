import React from "react";

interface OpenIMConversation {
  conversationID: string;
  conversationType: number;
  userID: string;
  groupID: string;
  showName: string;
  faceURL: string;

  recvMsgOpt: number;
  unreadCount: number;

  latestMsg: string;
  latestMsgSendTime: number;

  draftText: string;
  draftTextTime: number;

  isPinned: boolean;
  isPrivateChat: boolean;
}

interface OpenIMConversationListProps {
  conversations: OpenIMConversation[];

  loading?: boolean;

  selectedConversationID?: string;

  onSelectConversation: (
    conversation: OpenIMConversation,
  ) => void;
}

interface LatestMessage {
  clientMsgID?: string;
  serverMsgID?: string;

  createTime?: number;
  sendTime?: number;

  sendID?: string;
  recvID?: string;

  senderNickname?: string;

  content?: string;

  textElem?: {
    content?: string;
  };

  contentType?: number;
}

/*
 * =========================================
 * PARSE LATEST MESSAGE
 * =========================================
 */

function parseLatestMessage(
  latestMsg: string,
): LatestMessage | null {
  if (!latestMsg) {
    return null;
  }

  try {
    return JSON.parse(
      latestMsg,
    ) as LatestMessage;
  } catch (error) {
    console.error(
      "❌ Failed to parse latest OpenIM message:",
      error,
    );

    return null;
  }
}

/*
 * =========================================
 * MESSAGE PREVIEW
 * =========================================
 */

function getLatestMessagePreview(
  conversation: OpenIMConversation,
  latestMessage: LatestMessage | null,
) {
  /*
   * Text message.
   */
  const text =
    latestMessage?.textElem?.content ??
    latestMessage?.content;

  if (text) {
    return text;
  }

  /*
   * Draft should only be used when there
   * is no latest message text.
   */
  if (conversation.draftText) {
    return `Draft: ${conversation.draftText}`;
  }

  /*
   * Conversation has a message but it is
   * not a text message.
   */
  if (latestMessage) {
    switch (
      latestMessage.contentType
    ) {
      case 102:
        return "Picture";

      case 103:
        return "Voice message";

      case 104:
        return "Video";

      case 105:
        return "File";

      default:
        return "Message";
    }
  }

  return "No messages yet";
}

/*
 * =========================================
 * FORMAT MESSAGE TIME
 * =========================================
 */

function formatMessageTime(
  timestamp: number,
) {
  if (!timestamp) {
    return "";
  }

  const date =
    new Date(timestamp);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "";
  }

  const now =
    new Date();

  const isToday =
    date.toDateString() ===
    now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    );
  }

  /*
   * Yesterday.
   */
  const yesterday =
    new Date(now);

  yesterday.setDate(
    now.getDate() - 1,
  );

  if (
    date.toDateString() ===
    yesterday.toDateString()
  ) {
    return "Yesterday";
  }

  /*
   * Older messages.
   */
  return date.toLocaleDateString(
    [],
    {
      day: "2-digit",
      month: "short",
    },
  );
}

/*
 * =========================================
 * COMPONENT
 * =========================================
 */

export const OpenIMConversationList: React.FC<
  OpenIMConversationListProps
> = ({
  conversations,
  loading = false,
  selectedConversationID,
  onSelectConversation,
}) => {
  /*
   * =========================================
   * SORT CONVERSATIONS
   * =========================================
   *
   * Rules:
   *
   * 1. Pinned conversations first.
   * 2. Within each group, newest message first.
   */

  const sortedConversations =
    [...conversations].sort(
      (a, b) => {
        if (
          a.isPinned &&
          !b.isPinned
        ) {
          return -1;
        }

        if (
          !a.isPinned &&
          b.isPinned
        ) {
          return 1;
        }

        return (
          (b.latestMsgSendTime ?? 0) -
          (a.latestMsgSendTime ?? 0)
        );
      },
    );

  /*
   * =========================================
   * LOADING STATE
   * =========================================
   */

  if (loading) {
    return (
      <div
        style={{
          width: "100%",
        }}
      >
        <div
          style={{
            padding:
              "15px 16px",
            borderBottom:
              "1px solid #eee",
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          Conversations
        </div>

        <div className="openim-conversation-loading">
          <div className="openim-spinner" />

          <div className="openim-conversation-loading-text">
            Loading conversations...
          </div>
        </div>
      </div>
    );
  }

  /*
   * =========================================
   * EMPTY STATE
   * =========================================
   */

  if (
    !sortedConversations.length
  ) {
    return (
      <div
        style={{
          width: "100%",
        }}
      >
        <div
          style={{
            padding:
              "15px 16px",
            borderBottom:
              "1px solid #eee",
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          Conversations
        </div>

        <div
          style={{
            padding:
              "30px 20px",
            textAlign:
              "center",
            color: "#888",
          }}
        >
          No conversations yet
        </div>
      </div>
    );
  }

  /*
   * =========================================
   * CONVERSATION LIST
   * =========================================
   */

  return (
    <div
      style={{
        width: "100%",
      }}
    >
      {/* Header */}

      <div
        style={{
          padding:
            "15px 16px",
          borderBottom:
            "1px solid #eee",
          fontSize: "18px",
          fontWeight: 600,
        }}
      >
        Conversations
      </div>

      {/* Conversations */}

      {sortedConversations.map(
        (conversation) => {
          const latestMessage =
            parseLatestMessage(
              conversation.latestMsg,
            );

          const messageText =
            getLatestMessagePreview(
              conversation,
              latestMessage,
            );

          const isSelected =
            conversation.conversationID ===
            selectedConversationID;

          const hasUnread =
            conversation.unreadCount >
            0;

          return (
            <button
              key={
                conversation.conversationID
              }
              type="button"
              onClick={() =>
                onSelectConversation(
                  conversation,
                )
              }
              style={{
                width: "100%",
                display: "flex",
                alignItems:
                  "center",
                gap: "12px",
                padding:
                  "12px 16px",
                border: "none",
                borderBottom:
                  "1px solid #eee",
                backgroundColor:
                  isSelected
                    ? "#f0f0f0"
                    : hasUnread
                      ? "#fafafa"
                      : "#fff",
                cursor:
                  "pointer",
                textAlign:
                  "left",
                transition:
                  "background-color 0.15s ease",
              }}
            >
              {/* ================================= */}
              {/* PROFILE                           */}
              {/* ================================= */}

              <div
                style={{
                  position:
                    "relative",
                  flexShrink: 0,
                }}
              >
                {conversation.faceURL ? (
                  <img
                    src={
                      conversation.faceURL
                    }
                    alt={
                      conversation.showName
                    }
                    width={52}
                    height={52}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius:
                        "50%",
                      objectFit:
                        "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius:
                        "50%",
                      background:
                        "#ddd",
                      display: "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                      fontSize:
                        "20px",
                      color:
                        "#666",
                      fontWeight: 600,
                    }}
                  >
                    {conversation.showName
                      ?.charAt(0)
                      ?.toUpperCase() ??
                      "?"}
                  </div>
                )}

                {/* ================================= */}
                {/* PINNED INDICATOR                   */}
                {/* ================================= */}

                {conversation.isPinned && (
                  <div
                    title="Pinned"
                    style={{
                      position:
                        "absolute",
                      left: -2,
                      bottom: -2,
                      width: 18,
                      height: 18,
                      borderRadius:
                        "50%",
                      background:
                        "#666",
                      color:
                        "#fff",
                      display:
                        "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                      fontSize:
                        "10px",
                    }}
                  >
                    📌
                  </div>
                )}

                {/* ================================= */}
                {/* UNREAD BADGE                      */}
                {/* ================================= */}

                {hasUnread && (
                  <div
                    style={{
                      position:
                        "absolute",
                      top: -2,
                      right: -2,
                      minWidth: 20,
                      height: 20,
                      padding:
                        "0 5px",
                      borderRadius:
                        "10px",
                      background:
                        "#e53935",
                      color:
                        "#fff",
                      fontSize:
                        "11px",
                      fontWeight: 700,
                      display:
                        "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                      boxSizing:
                        "border-box",
                    }}
                  >
                    {conversation.unreadCount >
                    99
                      ? "99+"
                      : conversation.unreadCount}
                  </div>
                )}
              </div>

              {/* ================================= */}
              {/* CONVERSATION INFORMATION          */}
              {/* ================================= */}

              <div
                style={{
                  minWidth: 0,
                  flex: 1,
                }}
              >
                {/* Name + time */}

                <div
                  style={{
                    display:
                      "flex",
                    justifyContent:
                      "space-between",
                    alignItems:
                      "center",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      minWidth: 0,
                      fontSize:
                        "15px",
                      fontWeight:
                        hasUnread
                          ? 700
                          : 600,
                      overflow:
                        "hidden",
                      textOverflow:
                        "ellipsis",
                      whiteSpace:
                        "nowrap",
                    }}
                  >
                    {
                      conversation.showName
                    }
                  </div>

                  <div
                    style={{
                      flexShrink: 0,
                      fontSize:
                        "11px",
                      color:
                        hasUnread
                          ? "#333"
                          : "#999",
                      fontWeight:
                        hasUnread
                          ? 600
                          : 400,
                    }}
                  >
                    {formatMessageTime(
                      conversation.latestMsgSendTime,
                    )}
                  </div>
                </div>

                {/* Latest message */}

                <div
                  style={{
                    marginTop:
                      "5px",
                    display:
                      "flex",
                    alignItems:
                      "center",
                    gap: "6px",
                    fontSize:
                      "13px",
                    color:
                      hasUnread
                        ? "#333"
                        : "#888",
                    fontWeight:
                      hasUnread
                        ? 500
                        : 400,
                    overflow:
                      "hidden",
                  }}
                >
                  <span
                    style={{
                      overflow:
                        "hidden",
                      textOverflow:
                        "ellipsis",
                      whiteSpace:
                        "nowrap",
                    }}
                  >
                    {messageText}
                  </span>
                </div>
              </div>
            </button>
          );
        },
      )}
    </div>
  );
};

export default OpenIMConversationList;
