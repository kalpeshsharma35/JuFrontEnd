import { MessageItem, MessageViewType } from "@openim/wasm-client-sdk";

import { openIM } from "./openim";

/*
 * =========================================
 * CREATE TEXT MESSAGE
 * =========================================
 */

export async function createOpenIMTextMessage(
  text: string
): Promise<MessageItem> {
  console.log("📝 Creating OpenIM text message:", text);

  const result = await openIM.createTextMessage(text);

  console.log("📝 OpenIM create message result:", result);

  if (result.errCode !== 0) {
    throw new Error(result.errMsg || "Failed to create OpenIM message");
  }

  return result.data;
}

/*
 * =========================================
 * CREATE IMAGE MESSAGE FROM URL
 * =========================================
 */

export async function createOpenIMImageMessageByURL(
  imageUrl: string,
  options?: {
    width?: number;
    height?: number;
    size?: number;
    type?: string;
  }
): Promise<MessageItem> {
  const width = options?.width ?? 300;
  const height = options?.height ?? 300;
  const size = options?.size ?? 0;
  const type = options?.type ?? "image/png";

  const uuid = `gift-${Date.now()}`;

  const picture = {
    uuid,
    type,
    size,
    width,
    height,
    url: imageUrl,
  };

  const result = await openIM.createImageMessageByURL({
    sourcePath: imageUrl,

    sourcePicture: {
      ...picture,
    },

    bigPicture: {
      ...picture,
    },

    snapshotPicture: {
      ...picture,
    },
  });

  if (result.errCode !== 0) {
    throw new Error(result.errMsg || "Failed to create OpenIM image message");
  }

  console.log("🖼️ FINAL IMAGE MESSAGE:", JSON.stringify(result.data, null, 2));

  return result.data;
}

/*
 * =========================================
 * SEND MESSAGE
 * =========================================
 */

export async function sendOpenIMMessage(
  receiverID: string,
  message: MessageItem
) {
  console.log("📤 OPENIM SEND:", {
    receiverID,
    message: JSON.stringify(message, null, 2),
  });

  const result = await openIM.sendMessage({
    recvID: receiverID,
    groupID: "",
    message,
  });

  console.log("📤 OPENIM SEND RESULT:", result);

  if (result.errCode !== 0) {
    throw new Error(result.errMsg || "Failed to send OpenIM message");
  }

  return result;
}
export async function sendOpenIMImageMessage(
    receiverID: string,
    message: MessageItem,
  ) {
    const result =
      await openIM.sendMessageNotOss({
        recvID: receiverID,
        groupID: "",
        message,
      });
  
    if (result.errCode !== 0) {
      throw new Error(
        result.errMsg ||
          "Failed to send OpenIM image message",
      );
    }
  
    return result;
  }
/*
 * =========================================
 * MESSAGE HISTORY
 * =========================================
 */

export async function getOpenIMMessageHistory(
  conversationID: string,
  count = 50
) {
  console.log("📚 Loading OpenIM message history:", {
    conversationID,
    count,
  });

  const response = await openIM.getAdvancedHistoryMessageList({
    count,
    viewType: MessageViewType.History,
    startClientMsgID: "",
    conversationID,
  });

  console.log("📚 OpenIM history response:", response);

  if (response.errCode !== 0) {
    throw new Error(response.errMsg || "Failed to load OpenIM message history");
  }

  return response.data;
}

/*
 * =========================================
 * MARK CONVERSATION AS READ
 * =========================================
 */

export async function markOpenIMConversationAsRead(conversationID: string) {
  console.log("👀 OpenIM marking conversation as read:", conversationID);

  const response = await openIM.markConversationMessageAsRead(conversationID);

  console.log("👀 OpenIM mark conversation read response:", response);

  if (response.errCode !== 0) {
    throw new Error(
      response.errMsg || "Failed to mark OpenIM conversation as read"
    );
  }

  return response;
}
