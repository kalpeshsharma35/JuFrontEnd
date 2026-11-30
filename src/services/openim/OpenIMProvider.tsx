import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import type { MessageItem } from "@openim/wasm-client-sdk";

import {
  connectOpenIM,
  getOpenIMConnectionStatus,
  subscribeToOpenIMConnection,
} from "./openimConnection";

import {
  createOpenIMTextMessage,
  createOpenIMImageMessageByURL,
  sendOpenIMMessage,
  sendOpenIMImageMessage,
  getOpenIMMessageHistory,
  markOpenIMConversationAsRead,
} from "./openimMessages";

import { getOpenIMConversations } from "./openimConversations";

import { subscribeToOpenIMMessages } from "./openimEvents";

import type { OpenIMConnectionStatus } from "./openimTypes";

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

type MessageStatus = "sending" | "sent" | "failed";

interface OpenIMContextValue {
  connectionStatus: OpenIMConnectionStatus;

  connected: boolean;

  connect: () => Promise<void>;

  sendMessage: (receiverID: string, text: string) => Promise<any>;

  sendImageMessage: (receiverID: string, imageUrl: string) => Promise<any>;

  loadMessageHistory: (conversationID: string) => Promise<any>;

  conversations: OpenIMConversation[];

  loadingConversations: boolean;

  loadConversations: () => Promise<any>;

  markConversationAsRead: (conversationID: string) => Promise<void>;

  activeConversationID?: string;

  setActiveConversationID: (conversationID?: string) => void;

  messages: MessageItem[];

  messageStatuses: Record<string, MessageStatus>;
}

const OpenIMContext = createContext<OpenIMContextValue | undefined>(undefined);

interface OpenIMProviderProps {
  children: React.ReactNode;
  userId?: number | string;
}

export const OpenIMProvider: React.FC<OpenIMProviderProps> = ({
  children,
  userId,
}) => {
  /*
   * =========================================
   * CONNECTION STATUS
   * =========================================
   */

  const [connectionStatus, setConnectionStatus] =
    useState<OpenIMConnectionStatus>(getOpenIMConnectionStatus());

  /*
   * =========================================
   * MESSAGES
   * =========================================
   */

  const [messages, setMessages] = useState<MessageItem[]>([]);

  /*
   * =========================================
   * MESSAGE STATUSES
   * =========================================
   *
   * clientMsgID -> sending | sent | failed
   */

  const [messageStatuses, setMessageStatuses] = useState<
    Record<string, MessageStatus>
  >({});

  /*
   * =========================================
   * CONVERSATIONS
   * =========================================
   */

  const [conversations, setConversations] = useState<OpenIMConversation[]>([]);

  const [loadingConversations, setLoadingConversations] = useState(false);

  /*
   * =========================================
   * ACTIVE CONVERSATION
   * =========================================
   */

  const [activeConversationID, setActiveConversationID] = useState<
    string | undefined
  >(undefined);

  /*
   * Keep active conversation in a ref.
   *
   * This allows realtime listeners to know
   * which conversation is currently open.
   */

  const activeConversationIDRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    activeConversationIDRef.current = activeConversationID;
  }, [activeConversationID]);

  /*
   * =========================================
   * CONNECTION STATUS LISTENER
   * =========================================
   */

  useEffect(() => {
    const unsubscribe = subscribeToOpenIMConnection((status) => {
      console.log("🔌 OpenIMProvider connection status:", status);

      setConnectionStatus(status);
    });

    return unsubscribe;
  }, []);

  /*
   * =========================================
   * REALTIME MESSAGE LISTENER
   * =========================================
   */

  useEffect(() => {
    const unsubscribe = subscribeToOpenIMMessages((newMessages) => {
      console.log("📥 OpenIMProvider realtime messages:", newMessages);

      /*
       * =========================================
       * ADD REALTIME MESSAGES
       * =========================================
       */

      setMessages((previousMessages) => {
        const existingIDs = new Set(
          previousMessages.map((item) => item.clientMsgID).filter(Boolean)
        );

        const uniqueMessages = newMessages.filter((item) => {
          if (!item.clientMsgID) {
            return true;
          }

          return !existingIDs.has(item.clientMsgID);
        });

        if (!uniqueMessages.length) {
          console.log("ℹ️ Duplicate realtime messages ignored");

          return previousMessages;
        }

        console.log("➕ Adding realtime messages:", uniqueMessages);

        return [...previousMessages, ...uniqueMessages];
      });

      /*
       * =========================================
       * UPDATE MESSAGE STATUS
       * =========================================
       */

      for (const message of newMessages) {
        if (message.clientMsgID) {
          const isOwnMessage = String(message.sendID) === String(userId ?? "");

          if (isOwnMessage) {
            setMessageStatuses((previous) => {
              if (previous[message.clientMsgID!] === "sent") {
                return previous;
              }

              return {
                ...previous,
                [message.clientMsgID!]: "sent",
              };
            });
          }
        }
      }

      /*
       * =========================================
       * UPDATE CONVERSATION LIST
       * =========================================
       */

      setConversations((previousConversations) => {
        let updatedConversations = [...previousConversations];

        for (const message of newMessages) {
          /*
           * =====================================
           * DETERMINE INCOMING / OUTGOING
           * =====================================
           */

          const isIncoming = String(message.sendID) !== String(userId ?? "");

          /*
           * Incoming:
           *   sendID = other user
           *   recvID = current user
           *
           * Outgoing:
           *   sendID = current user
           *   recvID = other user
           */

          const participantID = isIncoming ? message.sendID : message.recvID;

          if (!participantID) {
            continue;
          }

          console.log("💬 Realtime conversation update:", {
            message,
            isIncoming,
            participantID,
            activeConversationID: activeConversationIDRef.current,
          });

          /*
           * =====================================
           * FIND CONVERSATION
           * =====================================
           */

          const conversationIndex = updatedConversations.findIndex(
            (conversation) =>
              String(conversation.userID) === String(participantID)
          );

          /*
           * =====================================
           * LATEST MESSAGE
           * =====================================
           */

          const latestMessage = JSON.stringify(message);

          const latestTime =
            message.sendTime ?? message.createTime ?? Date.now();

          /*
           * =====================================
           * EXISTING CONVERSATION
           * =====================================
           */

          if (conversationIndex !== -1) {
            const conversation = updatedConversations[conversationIndex];

            let unreadCount = conversation.unreadCount ?? 0;

            if (isIncoming) {
              const isActiveConversation =
                conversation.conversationID === activeConversationIDRef.current;

              if (isActiveConversation) {
                unreadCount = 0;
              } else {
                unreadCount = unreadCount + 1;
              }
            }

            const updatedConversation = {
              ...conversation,

              latestMsg: latestMessage,

              latestMsgSendTime: latestTime,

              unreadCount,
            };

            /*
             * Remove old position.
             */

            updatedConversations = updatedConversations.filter(
              (_, index) => index !== conversationIndex
            );

            /*
             * Put latest conversation
             * at the top.
             */

            updatedConversations.unshift(updatedConversation);
          }

          /*
           * If conversation does not exist
           * locally, don't create an incomplete
           * conversation.
           */
        }

        /*
         * =====================================
         * SORT CONVERSATIONS
         * =====================================
         */

        updatedConversations.sort((a, b) => {
          if (a.isPinned && !b.isPinned) {
            return -1;
          }

          if (!a.isPinned && b.isPinned) {
            return 1;
          }

          return b.latestMsgSendTime - a.latestMsgSendTime;
        });

        return updatedConversations;
      });
    });

    return unsubscribe;
  }, [userId]);

  /*
   * =========================================
   * CONNECT
   * =========================================
   */

  const connect = useCallback(async () => {
    try {
      await connectOpenIM();

      console.log("✅ OpenIMProvider connected");
    } catch (error) {
      console.error("❌ OpenIM connection failed:", error);

      setConnectionStatus("failed");

      throw error;
    }
  }, []);

  /*
   * =========================================
   * AUTO CONNECT
   * =========================================
   */

  useEffect(() => {
    if (!userId) {
      return;
    }

    console.log("🔵 OpenIMProvider authenticated user:", userId);

    connect().catch((error) => {
      console.error("❌ OpenIMProvider connection failed:", error);
    });
  }, [userId, connect]);

  const connected = connectionStatus === "connected";

  /*
   * =========================================
   * LOAD CONVERSATIONS
   * =========================================
   */

  const loadConversations = useCallback(async () => {
    console.log("📋 Provider loading conversations...");

    setLoadingConversations(true);

    try {
      const result = await getOpenIMConversations();

      console.log("📋 Provider conversations:", result);

      setConversations(result);

      return result;
    } catch (error) {
      console.error("❌ Failed to load conversations:", error);

      throw error;
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  /*
   * =========================================
   * LOAD CONVERSATIONS AFTER CONNECT
   * =========================================
   */

  useEffect(() => {
    if (!connected) {
      return;
    }

    console.log("🟢 OpenIM connected → loading conversations");

    loadConversations().catch((error) => {
      console.error("❌ Failed to load conversations:", error);
    });
  }, [connected, loadConversations]);

  /*
   * =========================================
   * SEND PREPARED MESSAGE
   * =========================================
   *
   * Shared pipeline for:
   *
   *   - text messages
   *   - image messages
   *   - future gift messages
   *   - other OpenIM message types
   *
   * Flow:
   *
   *   1. Add routing information
   *   2. Show message immediately
   *   3. Update conversation immediately
   *   4. Send to OpenIM
   *   5. Update status
   */

  const sendPreparedMessage = useCallback(
    async (
      receiverID: string,
      message: MessageItem,
      sender: (
        receiverID: string,
        message: MessageItem,
      ) => Promise<any> = sendOpenIMMessage,
    ) => {
      const optimisticMessage = {
        ...message,
        sendID:
          message.sendID ??
          String(userId ?? ""),
        recvID:
          message.recvID ??
          receiverID,
        createTime:
          message.createTime ??
          Date.now(),
        sendTime:
          message.sendTime ??
          Date.now(),
      } as MessageItem;
  
      // ---------------------------------
      // 1. Mark as sending
      // ---------------------------------
  
      if (optimisticMessage.clientMsgID) {
        setMessageStatuses(
          (previous) => ({
            ...previous,
            [optimisticMessage.clientMsgID!]:
              "sending",
          }),
        );
      }
  
      // ---------------------------------
      // 2. Add optimistic message
      // ---------------------------------
  
      setMessages((previousMessages) => {
        const alreadyExists =
          optimisticMessage.clientMsgID
            ? previousMessages.some(
                (item) =>
                  item.clientMsgID ===
                  optimisticMessage.clientMsgID,
              )
            : false;
  
        if (alreadyExists) {
          return previousMessages;
        }
  
        return [
          ...previousMessages,
          optimisticMessage,
        ];
      });
  
      // ---------------------------------
      // 3. Update conversation preview
      // ---------------------------------
  
      setConversations((previousConversations) => {
        const index =
          previousConversations.findIndex(
            (conversation) =>
              String(conversation.userID) ===
              String(receiverID),
          );
  
        if (index === -1) {
          return previousConversations;
        }
  
        const conversation =
          previousConversations[index];
  
        const latestTime =
          optimisticMessage.sendTime ??
          optimisticMessage.createTime ??
          Date.now();
  
        const updatedConversation = {
          ...conversation,
  
          latestMsg:
            JSON.stringify(optimisticMessage),
  
          latestMsgSendTime:
            latestTime,
  
          unreadCount:
            conversation.unreadCount ?? 0,
        };
  
        const updated =
          previousConversations.filter(
            (_, itemIndex) =>
              itemIndex !== index,
          );
  
        updated.unshift(
          updatedConversation,
        );
  
        updated.sort((a, b) => {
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
            b.latestMsgSendTime -
            a.latestMsgSendTime
          );
        });
  
        return updated;
      });
  
      // ---------------------------------
      // 4. Actually send
      // ---------------------------------
  
      try {
        const sendResult =
          await sender(
            receiverID,
            optimisticMessage,
          );
  
        // ---------------------------------
        // 5. Mark as sent
        // ---------------------------------
  
        if (optimisticMessage.clientMsgID) {
          setMessageStatuses(
            (previous) => ({
              ...previous,
              [optimisticMessage.clientMsgID!]:
                "sent",
            }),
          );
        }
  
        return {
          sendResult,
          message: optimisticMessage,
        };
      } catch (error) {
        // ---------------------------------
        // 6. Mark as failed
        // ---------------------------------
  
        if (optimisticMessage.clientMsgID) {
          setMessageStatuses(
            (previous) => ({
              ...previous,
              [optimisticMessage.clientMsgID!]:
                "failed",
            }),
          );
        }
  
        throw error;
      }
    },
    [userId],
  );

  /*
   * =========================================
   * SEND TEXT MESSAGE
   * =========================================
   */

  const sendMessage = useCallback(
    async (
      receiverID: string,
      text: string,
    ) => {
      const message =
        await createOpenIMTextMessage(text);
  
      return sendPreparedMessage(
        receiverID,
        message,
        sendOpenIMMessage,
      );
    },
    [sendPreparedMessage],
  );

  /*
   * =========================================
   * SEND IMAGE MESSAGE
   * =========================================
   *
   * Used for:
   *
   *   - gift images
   *   - normal image messages
   *   - images already hosted on DO Spaces
   *
   * OpenIM creates a native Picture message.
   */

  const sendImageMessage = useCallback(
    async (
      receiverID: string,
      imageUrl: string,
    ) => {
      const message =
        await createOpenIMImageMessageByURL(
          imageUrl,
          {
            width: 300,
            height: 300,
            type: "image/jpeg",
          },
        );
  
      return sendPreparedMessage(
        receiverID,
        message,
        sendOpenIMImageMessage,
      );
    },
    [sendPreparedMessage],
  );

  /*
   * =========================================
   * LOAD MESSAGE HISTORY
   * =========================================
   */

  const loadMessageHistory = useCallback(async (conversationID: string) => {
    console.log("📚 Provider loading history:", conversationID);

    const result = await getOpenIMMessageHistory(conversationID);

    const historyMessages = result.messageList ?? [];

    console.log("📚 History messages:", {
      count: historyMessages.length,
      messages: historyMessages,
    });

    setMessages((previousMessages) => {
      const historyIDs = new Set(
        historyMessages.map((item) => item.clientMsgID).filter(Boolean)
      );

      const localMessages = previousMessages.filter(
        (item) => !item.clientMsgID || !historyIDs.has(item.clientMsgID)
      );

      return [...historyMessages, ...localMessages];
    });

    return result;
  }, []);

  /*
   * =========================================
   * MARK CONVERSATION AS READ
   * =========================================
   */

  const markConversationAsRead = useCallback(async (conversationID: string) => {
    console.log("👀 Marking conversation as read:", conversationID);

    /*
     * Clear local unread badge immediately.
     */

    setConversations((previousConversations) =>
      previousConversations.map((conversation) =>
        conversation.conversationID === conversationID
          ? {
              ...conversation,
              unreadCount: 0,
            }
          : conversation
      )
    );

    /*
     * Tell OpenIM SDK.
     */

    try {
      await markOpenIMConversationAsRead(conversationID);

      console.log("✅ OpenIM conversation marked as read:", conversationID);
    } catch (error) {
      console.error("❌ Failed to mark OpenIM conversation as read:", error);

      return;
    }

    /*
     * Refresh conversation list so
     * React state matches OpenIM state.
     */

    try {
      const latestConversations = await getOpenIMConversations();

      setConversations(latestConversations);

      console.log("🔄 Conversations synchronized after read");
    } catch (error) {
      console.error(
        "⚠️ Failed to refresh conversations after marking read:",
        error
      );
    }
  }, []);

  /*
   * =========================================
   * PROVIDER
   * =========================================
   */

  return (
    <OpenIMContext.Provider
      value={{
        connectionStatus,

        connected,

        connect,

        sendMessage,

        sendImageMessage,

        loadMessageHistory,

        conversations,

        loadingConversations,

        loadConversations,

        markConversationAsRead,

        activeConversationID,

        setActiveConversationID,

        messages,

        messageStatuses,
      }}
    >
      {children}
    </OpenIMContext.Provider>
  );
};

export function useOpenIM() {
  const context = useContext(OpenIMContext);

  if (!context) {
    throw new Error("useOpenIM must be used inside OpenIMProvider");
  }

  return context;
}
