import { openIM } from "./openim";

export async function getOpenIMConversations() {
  console.log("📋 Loading OpenIM conversations...");

  const response =
    await openIM.getAllConversationList();

  console.log(
    "📋 OpenIM conversations response:",
    response,
  );

  if (response.errCode !== 0) {
    throw new Error(
      response.errMsg ||
        "Failed to load OpenIM conversations",
    );
  }

  const conversations =
    response.data ?? [];

    console.log(
        "📋 OpenIM conversations:",
        {
          count: conversations.length,
          conversations,
        },
      );
      
      console.log(
        "📋 First conversation details:",
        JSON.stringify(
          conversations[0],
          null,
          2,
        ),
      );

  return conversations;
}
