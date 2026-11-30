import React, { useEffect, useRef, useState } from "react";

import OpenIMConversationList from "@/components/openim/OpenIMConversationList";

import { useOpenIM } from "@/services/openim/OpenIMProvider";

import "./OpenIMTestPage.css";

import {
  fetchGifts,
  sendGiftApi,
  type Gift,
  type GiftCategory,
} from "@/services/streamService";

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

interface OpenIMGiftMessage {
  type: "gift";
  giftId: number;
  giftName: string;
  giftIcon: string;
  price: number;
  quantity: number;
  total: number;
}

const OpenIMTestPage: React.FC = () => {
  /*
   * =========================================
   * OPENIM
   * =========================================
   */

  const {
    connected,
    messages,
    conversations,
    sendMessage,
    loadMessageHistory,
    markConversationAsRead,
    setActiveConversationID,
    loadingConversations,
    messageStatuses,
  } = useOpenIM();

  /*
   * =========================================
   * STATE
   * =========================================
   */

  const [selectedConversation, setSelectedConversation] =
    useState<OpenIMConversation | null>(null);

  const [message, setMessage] = useState("");

  const [sending, setSending] = useState(false);

  const [loadingHistory, setLoadingHistory] = useState(false);

  /*
   * =========================================
   * GIFTS
   * =========================================
   */

  const [giftCategories, setGiftCategories] = useState<GiftCategory[]>([]);

  const [loadingGifts, setLoadingGifts] = useState(false);

  const [showGiftDrawer, setShowGiftDrawer] = useState(false);

  const [selectedGiftCategory, setSelectedGiftCategory] = useState<
    number | "all"
  >("all");

  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);

  const [giftQuantity, setGiftQuantity] = useState(1);

  const [sendingGift, setSendingGift] = useState(false);

  /*
   * =========================================
   * MOBILE
   * =========================================
   */

  const [showMobileChat, setShowMobileChat] = useState(false);

  /*
   * =========================================
   * REFS
   * =========================================
   */

  const messagesEndRef = useRef<HTMLDivElement>(null);

  /*
   * =========================================
   * LOAD GIFTS
   * =========================================
   */

  useEffect(() => {
    const loadGifts = async () => {
      try {
        setLoadingGifts(true);

        const data = await fetchGifts();

        console.log("🎁 Gift categories loaded:", data);

        setGiftCategories(data);
      } catch (error) {
        console.error("❌ Failed to load gifts:", error);
      } finally {
        setLoadingGifts(false);
      }
    };

    loadGifts();
  }, []);

  /*
   * =========================================
   * DEBUG
   * =========================================
   */

  useEffect(() => {
    console.log("🧪 OpenIMTestPage messages updated:", {
      totalMessages: messages.length,
      messages,
    });
  }, [messages]);

  useEffect(() => {
    console.log("💬 OpenIMTestPage conversations updated:", {
      count: conversations.length,
      conversations,
    });
  }, [conversations]);

  /*
   * =========================================
   * VISIBLE GIFTS
   * =========================================
   */

  const visibleGifts =
    selectedGiftCategory === "all"
      ? giftCategories.flatMap((category) => category.gifts)
      : giftCategories.find((category) => category.id === selectedGiftCategory)
          ?.gifts ?? [];

  /*
   * =========================================
   * SELECTED GIFT TOTAL
   * =========================================
   */

  const giftTotal = selectedGift ? selectedGift.price * giftQuantity : 0;

  /*
   * =========================================
   * AUTO SCROLL
   * =========================================
   */

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    if (loadingHistory) {
      return;
    }

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, selectedConversation, loadingHistory]);

  /*
   * =========================================
   * SELECT CONVERSATION
   * =========================================
   */

  const handleSelectConversation = async (conversation: OpenIMConversation) => {
    console.log("💬 Selected conversation:", conversation);

    setSelectedConversation(conversation);

    setActiveConversationID(conversation.conversationID);

    setShowMobileChat(true);

    setLoadingHistory(true);

    try {
      await markConversationAsRead(conversation.conversationID);

      console.log(
        "👀 Conversation marked as read:",
        conversation.conversationID
      );

      console.log(
        "📚 Loading conversation history:",
        conversation.conversationID
      );

      const result = await loadMessageHistory(conversation.conversationID);

      console.log("✅ Conversation history loaded:", result);

      console.log("📨 History message count:", result.messageList?.length ?? 0);
    } catch (error) {
      console.error("❌ Failed to load conversation:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  /*
   * =========================================
   * BACK TO CONVERSATIONS
   * =========================================
   */

  const handleBackToConversations = () => {
    console.log("⬅️ Returning to conversation list");

    setShowMobileChat(false);

    setActiveConversationID(undefined);
  };

  /*
   * =========================================
   * SEND NORMAL MESSAGE
   * =========================================
   */

  const handleSendMessage = async () => {
    const text = message.trim();

    if (!text || !selectedConversation) {
      return;
    }

    if (!connected) {
      console.error("❌ OpenIM is not connected");
      return;
    }

    try {
      setSending(true);

      console.log("📨 Sending message:", {
        receiverID: selectedConversation.userID,
        text,
      });

      const result = await sendMessage(selectedConversation.userID, text);

      console.log("✅ Message sent successfully:", result?.message);

      setMessage("");
    } catch (error) {
      console.error("❌ Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  /*
   * =========================================
   * OPEN GIFT DRAWER
   * =========================================
   */

  const handleOpenGiftDrawer = () => {
    if (!selectedConversation) {
      return;
    }

    setShowGiftDrawer((prev) => !prev);
  };

  /*
   * =========================================
   * SELECT GIFT
   * =========================================
   */

  const handleSelectGift = (gift: Gift) => {
    console.log("🎁 Selected gift:", gift);

    setSelectedGift(gift);

    setGiftQuantity(1);
  };

  /*
   * =========================================
   * CHANGE GIFT QUANTITY
   * =========================================
   */

  const handleDecreaseGiftQuantity = () => {
    setGiftQuantity((current) => Math.max(1, current - 1));
  };

  const handleIncreaseGiftQuantity = () => {
    setGiftQuantity((current) => current + 1);
  };

  /*
   * =========================================
   * SEND GIFT
   * =========================================
   */

  const handleSendGift = async () => {
    if (!selectedConversation) {
      console.log("❌ No selected conversation");
      return;
    }

    if (!selectedGift) {
      console.log("❌ No selected gift");
      return;
    }

    if (giftQuantity < 1) {
      console.log("❌ Invalid gift quantity:", giftQuantity);
      return;
    }

    if (!connected) {
      console.error("❌ OpenIM is not connected");
      return;
    }

    try {
      setSendingGift(true);

      console.log("🎁 STEP 1 - Sending gift transaction:", {
        receiverID: selectedConversation.userID,
        giftID: selectedGift.id,
        giftName: selectedGift.name,
        giftType: selectedGift.type,
        quantity: giftQuantity,
        price: selectedGift.price,
        total: giftTotal,
      });

      /*
       * =========================================
       * 1. SEND GIFT TRANSACTION
       * =========================================
       *
       * Backend handles:
       * - gift validation
       * - balance validation
       * - coin deduction
       * - receiver processing
       */

      const response = await sendGiftApi(
        selectedConversation.userID,
        selectedGift.id,
        selectedGift.type,
        giftQuantity
      );

      console.log("✅ STEP 1 SUCCESS - Gift API response:", response.data);

      /*
       * =========================================
       * 2. CREATE OPENIM GIFT MESSAGE
       * =========================================
       */

      const giftMessage: OpenIMGiftMessage = {
        type: "gift",
        giftId: selectedGift.id,
        giftName: selectedGift.name,
        giftIcon: selectedGift.icon,
        price: selectedGift.price,
        quantity: giftQuantity,
        total: giftTotal,
      };

      console.log("🎁 STEP 2 - Gift message:", giftMessage);

      /*
       * =========================================
       * 3. SEND GIFT MESSAGE THROUGH OPENIM
       * =========================================
       */

      console.log("💬 STEP 3 - Sending OpenIM gift message");

      const messageResult = await sendMessage(
        selectedConversation.userID,
        JSON.stringify(giftMessage)
      );

      console.log("✅ STEP 3 SUCCESS - OpenIM gift message:", messageResult);

      /*
       * =========================================
       * 4. RESET UI
       * =========================================
       */

      setSelectedGift(null);

      setGiftQuantity(1);

      setShowGiftDrawer(false);

      console.log("🎁 Gift sent successfully");
    } catch (error: any) {
      console.error("❌ Failed to send gift:", error);

      console.error("❌ Gift API error response:", error?.response?.data);

      console.error("❌ Gift error message:", error?.message);
    } finally {
      setSendingGift(false);
    }
  };

  /*
   * =========================================
   * PARSE GIFT MESSAGE
   * =========================================
   */

  const parseGiftMessage = (content: string): OpenIMGiftMessage | null => {
    if (!content) {
      return null;
    }

    try {
      const parsed = JSON.parse(content);

      if (
        parsed &&
        parsed.type === "gift" &&
        typeof parsed.giftId === "number" &&
        typeof parsed.giftName === "string" &&
        typeof parsed.giftIcon === "string"
      ) {
        return parsed as OpenIMGiftMessage;
      }

      return null;
    } catch {
      return null;
    }
  };

  /*
   * =========================================
   * FILTER MESSAGES
   * =========================================
   */

  const selectedConversationMessages = selectedConversation
    ? messages.filter(
        (item) =>
          String(item.sendID) === String(selectedConversation.userID) ||
          String(item.recvID) === String(selectedConversation.userID)
      )
    : [];

  /*
   * =========================================
   * UI
   * =========================================
   */

  return (
    <div className="openim-page">
      <div className="openim-container">
        {/* ================================= */}
        {/* CONVERSATION LIST                  */}
        {/* ================================= */}

        <div
          className={`openim-conversation-panel ${
            showMobileChat ? "openim-mobile-hidden" : ""
          }`}
        >
          <OpenIMConversationList
            conversations={conversations}
            selectedConversationID={selectedConversation?.conversationID}
            onSelectConversation={handleSelectConversation}
            loading={!connected || loadingConversations}
          />
        </div>

        {/* ================================= */}
        {/* CHAT                               */}
        {/* ================================= */}

        <div
          className={`openim-chat-panel ${
            !showMobileChat ? "openim-mobile-hidden" : ""
          }`}
        >
          {!selectedConversation ? (
            <div className="openim-empty-state">
              <div className="openim-empty-title">Select a conversation</div>

              <div className="openim-empty-description">
                Choose a conversation from the list to start chatting.
              </div>
            </div>
          ) : (
            <>
              {/* ============================= */}
              {/* CHAT HEADER                     */}
              {/* ============================= */}
              <div className="openim-chat-header">
                <button
                  type="button"
                  className="openim-mobile-back"
                  onClick={handleBackToConversations}
                  aria-label="Back to conversations"
                >
                  ←
                </button>

                {selectedConversation.faceURL ? (
                  <img
                    src={selectedConversation.faceURL}
                    alt={selectedConversation.showName}
                    className="openim-chat-avatar"
                  />
                ) : (
                  <div className="openim-chat-avatar openim-chat-avatar-placeholder">
                    {selectedConversation.showName?.charAt(0)?.toUpperCase() ??
                      "?"}
                  </div>
                )}

                <div className="openim-chat-user-info">
                  <div className="openim-chat-user-name">
                    {selectedConversation.showName}
                  </div>

                  <div className="openim-chat-user-id">
                    OpenIM ID: {selectedConversation.userID}
                  </div>
                </div>
              </div>
              {/* ============================= */}
              {/* MESSAGES                       */}
              {/* ============================= */}
              <div className="openim-messages">
                {loadingHistory ? (
                  <div className="openim-loading">
                    <div className="openim-spinner" />

                    <div>Loading messages...</div>
                  </div>
                ) : !selectedConversationMessages.length ? (
                  <div className="openim-no-messages">No messages yet</div>
                ) : (
                  selectedConversationMessages.map((item, index) => {
                    /*
                     * ==========================
                     * MESSAGE DIRECTION
                     * ==========================
                     */

                    const isMine =
                      String(item.recvID) ===
                      String(selectedConversation.userID);

                    /*
                     * ==========================
                     * MESSAGE TEXT
                     * ==========================
                     */

                    const text = item.textElem?.content ?? item.content ?? "";

                    /*
                     * ==========================
                     * GIFT DETECTION
                     * ==========================
                     */

                    const giftMessage = parseGiftMessage(text);

                    /*
                     * ==========================
                     * MESSAGE KEY
                     * ==========================
                     */

                    const messageKey =
                      item.clientMsgID ??
                      `${item.sendID}-${item.recvID}-${item.createTime}-${index}`;

                    /*
                     * ==========================
                     * MESSAGE STATUS
                     * ==========================
                     */

                    const status = item.clientMsgID
                      ? messageStatuses[item.clientMsgID]
                      : undefined;

                    return (
                      <div
                        key={messageKey}
                        className={`openim-message-row ${
                          isMine
                            ? "openim-message-row-mine"
                            : "openim-message-row-other"
                        }`}
                      >
                        <div
                          className={`openim-message-bubble ${
                            isMine
                              ? "openim-message-bubble-mine"
                              : "openim-message-bubble-other"
                          }`}
                        >
                          {/* ======================== */}
                          {/* NORMAL IMAGE MESSAGE      */}
                          {/* ======================== */}

                          {item.contentType === 102 && item.pictureElem ? (
                            <img
                              src={item.pictureElem.sourcePicture?.url}
                              alt="Image message"
                              className="openim-message-image"
                            />
                          ) : giftMessage ? (
                            /* ======================== */
                            /* GIFT MESSAGE              */
                            /* ======================== */

                            <div className="openim-gift-message">
                              <img
                                src={giftMessage.giftIcon}
                                alt={giftMessage.giftName}
                                className="openim-gift-message-icon"
                              />

                              <div className="openim-gift-message-info">
                                <div className="openim-gift-message-name">
                                  🎁 {giftMessage.giftName}
                                </div>

                                <div className="openim-gift-message-quantity">
                                  × {giftMessage.quantity}
                                </div>

                                <div className="openim-gift-message-total">
                                  {giftMessage.total} coins
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* ======================== */
                            /* NORMAL TEXT MESSAGE       */
                            /* ======================== */

                            <div className="openim-message-text">{text}</div>
                          )}

                          {/* ======================== */}
                          {/* MESSAGE META               */}
                          {/* ======================== */}

                          <div className="openim-message-meta">
                            <div className="openim-message-sender">
                              {item.senderNickname ?? item.sendID}
                            </div>

                            {isMine && item.clientMsgID && status && (
                              <div
                                className={`openim-message-status openim-message-status-${status}`}
                              >
                                {status === "sending"
                                  ? "◌"
                                  : status === "sent"
                                  ? "✓"
                                  : "⚠"}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>
              {/* ============================= */}
              {/* GIFT DRAWER                    */}
              {/* ============================= */}
              {showGiftDrawer && (
                <div className="openim-gift-drawer">
                  {/* ============================== */}
                  {/* DRAWER HEADER                   */}
                  {/* ============================== */}

                  <div className="openim-gift-drawer-header">
                    <div>
                      <div className="openim-gift-drawer-title">
                        Send a Gift 🎁
                      </div>

                      {selectedConversation && (
                        <div className="openim-gift-drawer-subtitle">
                          Send to {selectedConversation.showName}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="openim-gift-drawer-close"
                      onClick={() => setShowGiftDrawer(false)}
                      aria-label="Close gifts"
                    >
                      ×
                    </button>
                  </div>

                  {/* ============================== */}
                  {/* CATEGORY TABS                   */}
                  {/* ============================== */}

                  <div className="openim-gift-categories-wrapper">
                    <div className="openim-gift-categories">
                      <button
                        type="button"
                        className={`openim-gift-category ${
                          selectedGiftCategory === "all"
                            ? "openim-gift-category-active"
                            : ""
                        }`}
                        onClick={() => {
                          setSelectedGiftCategory("all");
                          setSelectedGift(null);
                          setGiftQuantity(1);
                        }}
                      >
                        All
                      </button>

                      {giftCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          className={`openim-gift-category ${
                            selectedGiftCategory === category.id
                              ? "openim-gift-category-active"
                              : ""
                          }`}
                          onClick={() => {
                            setSelectedGiftCategory(category.id);
                            setSelectedGift(null);
                            setGiftQuantity(1);
                          }}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ============================== */}
                  {/* SCROLLABLE GIFT AREA            */}
                  {/* ============================== */}

                  <div className="openim-gift-content">
                    <div className="openim-gift-grid">
                      {loadingGifts ? (
                        <div className="openim-gift-loading">
                          Loading gifts...
                        </div>
                      ) : !visibleGifts.length ? (
                        <div className="openim-gift-empty">
                          No gifts available
                        </div>
                      ) : (
                        visibleGifts.map((gift) => (
                          <button
                            key={gift.id}
                            type="button"
                            className={`openim-gift-item ${
                              selectedGift?.id === gift.id
                                ? "openim-gift-item-selected"
                                : ""
                            }`}
                            onClick={() => handleSelectGift(gift)}
                          >
                            <div className="openim-gift-item-image-wrapper">
                              <img
                                src={gift.icon}
                                alt={gift.name}
                                className="openim-gift-icon"
                              />

                              {selectedGift?.id === gift.id && (
                                <div className="openim-gift-selected-check">
                                  ✓
                                </div>
                              )}
                            </div>

                            <div className="openim-gift-name">{gift.name}</div>

                            <div className="openim-gift-price">
                              🪙 {gift.price}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* ============================== */}
                  {/* SELECTED GIFT FOOTER            */}
                  {/* ============================== */}

                  <div className="openim-gift-footer">
                    {!selectedGift ? (
                      <div className="openim-gift-footer-empty">
                        <span>🎁</span>
                        <span>Select a gift to send</span>
                      </div>
                    ) : (
                      <>
                        {/* SELECTED GIFT */}

                        <div className="openim-selected-gift">
                          <img
                            src={selectedGift.icon}
                            alt={selectedGift.name}
                            className="openim-selected-gift-icon"
                          />

                          <div className="openim-selected-gift-info">
                            <div className="openim-selected-gift-name">
                              {selectedGift.name}
                            </div>

                            <div className="openim-selected-gift-price">
                              🪙 {selectedGift.price} each
                            </div>
                          </div>

                          {/* QUANTITY */}

                          <div className="openim-gift-quantity">
                            <button
                              type="button"
                              onClick={handleDecreaseGiftQuantity}
                              disabled={giftQuantity <= 1 || sendingGift}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>

                            <span>{giftQuantity}</span>

                            <button
                              type="button"
                              onClick={handleIncreaseGiftQuantity}
                              disabled={sendingGift}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* TOTAL + SEND */}

                        <div className="openim-gift-footer-action">
                          <div className="openim-gift-total">
                            <span>Total</span>

                            <strong>🪙 {giftTotal}</strong>
                          </div>

                          <button
                            type="button"
                            className="openim-send-gift-button"
                            onClick={handleSendGift}
                            disabled={sendingGift || !selectedGift}
                          >
                            {sendingGift ? (
                              <>
                                <span className="openim-send-gift-spinner" />
                                Sending...
                              </>
                            ) : (
                              <>🎁 Send Gift</>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
              {/* ============================= */}
              {/* MESSAGE INPUT                  */}
              {/* ============================= */}
              <div className="openim-input-container">
                {/* GIFT BUTTON */}

                <button
                  type="button"
                  className="openim-gift-button"
                  onClick={handleOpenGiftDrawer}
                  disabled={!selectedConversation}
                  aria-label="Open gifts"
                >
                  🎁
                </button>

                {/* MESSAGE INPUT */}

                <input
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();

                      handleSendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  disabled={!connected || sending}
                  className="openim-message-input"
                />

                {/* SEND MESSAGE */}

                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!connected || sending || !message.trim()}
                  className="openim-send-button"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpenIMTestPage;
