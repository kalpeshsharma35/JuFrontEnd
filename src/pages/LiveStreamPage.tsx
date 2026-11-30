import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Eye } from "lucide-react";
import { useParams } from "react-router-dom";
import Hls from "hls.js";

import { useStream } from "@/context/StreamContext";
import TopUpDrawer from "@/components/TopUpDrawer";
import ProfileDrawer from "@/components/ProfileDrawer";
import GiftDrawer from "@/components/GiftDrawer";
import { BlastGiftOverlay } from "./BlastGiftOverlay";

export default function LiveStreamPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [msgText, setMsgText] = useState("");

  const { hostId } = useParams<{ hostId: string }>();

  // 🎯 From StreamContext
  const {
    host,
    messages,
    sendRoomMessage,
    gifts,
    blastGifts,
    handleSendGift,
    handleExitRoom,
    onlineCount,
    handleFollow,
    micUsers,
  } = useStream();

  const [showChatInput, setShowChatInput] = useState(false);
  const [showGiftDrawer, setShowGiftDrawer] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [isFollowing, setIsFollowing] = useState(false);

  const [followersCount, setFollowersCount] = useState(
    host?.total_followers || 0
  );

  const [isLoading, setIsLoading] = useState(false);
  const [showFollow, setShowFollow] = useState(false);

  // 🎥 Starmate stream state
  const [streamLoading, setStreamLoading] = useState(true);
  const [streamError, setStreamError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);

  console.log("hostId",hostId)
  /**
   * Starmate stream identity
   *
   * RTMP:
   * rtmp://starrtmp.in/starmatelive/{hostId}
   *
   * Browser playback requires HLS/WebRTC.
   *
   * IMPORTANT:
   * Verify this HLS URL with Starmate.
   */
  const rtmpUrl = hostId
  ? `rtmp://starrtmp.in/starmatelive/${hostId}`
  : "";

  const hlsUrl = hostId
  ? `https://starrtmp.in/starmatelive/${hostId}.m3u8`
  : "";

  /**
   * 🎥 Initialize Starmate HLS player
   */
useEffect(() => {
  console.log("🔥🔥🔥 STREAM EFFECT RUNNING 🔥🔥🔥");
  console.log("Host ID:", hostId);
  console.log("HLS URL:", hlsUrl);
  console.log("Video element:", videoRef.current);

  const video = videoRef.current;

  if (!video) {
    console.warn("⚠️ Video element is not mounted yet");
    return;
  }

  if (!hostId || !hlsUrl) {
    console.warn("⚠️ Missing hostId or hlsUrl", {
      hostId,
      hlsUrl,
    });
    return;
  }

  console.log("=================================");
  console.log("🚀 STARMATE LIVE STREAM");
  console.log("Host ID:", hostId);
  console.log("HLS URL:", hlsUrl);
  console.log("=================================");

  let hls: Hls | null = null;

  setStreamLoading(true);
  setStreamError("");
  setIsPlaying(false);

  // Safari / iOS native HLS
  if (video.canPlayType("application/vnd.apple.mpegurl")) {
    console.log("🍎 Using native HLS");

    video.src = hlsUrl;

    const handleLoadedMetadata = async () => {
      console.log("✅ HLS metadata loaded");

      try {
        await video.play();

        console.log("▶️ Video playing");

        setIsPlaying(true);
        setStreamLoading(false);
      } catch (error) {
        console.warn("⚠️ Autoplay blocked:", error);

        setStreamLoading(false);
        setStreamError("Tap the video to start the live stream.");
      }
    };

    const handleCanPlay = () => {
      console.log("✅ Video can play");
      setStreamLoading(false);
    };

    // const handleError = () => {
    //   console.error("❌ Native HLS playback error");

    //   setStreamLoading(false);
    //   setStreamError("Unable to play the live stream.");
    // };

    const handleError = () => {
      const error = video.error;
    
      console.error("❌ NATIVE HLS ERROR");
      console.error("video.error:", error);
      console.error("error.code:", error?.code);
      console.error("error.message:", error?.message);
    
      setStreamLoading(false);
      setStreamError("Unable to play the live stream.");
    };

    video.addEventListener(
      "loadedmetadata",
      handleLoadedMetadata
    );

    video.addEventListener(
      "canplay",
      handleCanPlay
    );

    video.addEventListener(
      "error",
      handleError
    );

    return () => {
      console.log("🧹 Cleaning native HLS");

      video.pause();
      video.removeAttribute("src");
      video.load();

      video.removeEventListener(
        "loadedmetadata",
        handleLoadedMetadata
      );

      video.removeEventListener(
        "canplay",
        handleCanPlay
      );

      video.removeEventListener(
        "error",
        handleError
      );
    };
  }

  // Chrome / Firefox / Edge
  if (Hls.isSupported()) {
    console.log("🌐 Using hls.js");

    hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,

      liveSyncDurationCount: 2,
      liveMaxLatencyDurationCount: 5,

      maxLiveSyncPlaybackRate: 1.5,

      maxBufferLength: 5,
      backBufferLength: 0,

      manifestLoadingMaxRetry: 3,
      manifestLoadingRetryDelay: 1000,

      levelLoadingMaxRetry: 3,
      levelLoadingRetryDelay: 1000,

      fragLoadingMaxRetry: 3,
      fragLoadingRetryDelay: 1000,
    });

    hlsRef.current = hls;

    console.log("📡 Loading HLS:", hlsUrl);

    hls.loadSource(hlsUrl);
    hls.attachMedia(video);

    hls.on(
      Hls.Events.MANIFEST_LOADING,
      () => {
        console.log("📥 Loading HLS manifest...");
      }
    );

    hls.on(
      Hls.Events.MANIFEST_PARSED,
      async () => {
        console.log("✅ Starmate HLS manifest loaded");

        setStreamLoading(false);

        try {
          await video.play();

          console.log("▶️ Starmate stream started");

          setIsPlaying(true);
          setStreamError("");
        } catch (error) {
          console.warn("⚠️ Autoplay blocked:", error);

          setStreamError(
            "Tap the video to start the live stream."
          );
        }
      }
    );

    hls.on(
      Hls.Events.FRAG_BUFFERED,
      () => {
        console.log("📦 HLS fragment buffered");

        setStreamLoading(false);
      }
    );

    hls.on(
      Hls.Events.ERROR,
      (_event, data) => {
        console.error("❌ HLS ERROR:", data);

        if (!data.fatal) {
          return;
        }

        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            console.warn(
              "🔄 HLS network error. Restarting load..."
            );

            setStreamError(
              "Connecting to live stream..."
            );

            hls?.startLoad();
            break;

          case Hls.ErrorTypes.MEDIA_ERROR:
            console.warn(
              "🔄 HLS media error. Recovering..."
            );

            hls?.recoverMediaError();
            break;

          default:
            console.error(
              "💥 Fatal HLS error:",
              data
            );

            setStreamLoading(false);

            setStreamError(
              "Unable to play the live stream."
            );

            hls?.destroy();

            break;
        }
      }
    );

    return () => {
      console.log("🧹 Destroying HLS player");

      if (hls) {
        hls.destroy();
      }

      hlsRef.current = null;

      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }

  console.error(
    "❌ This browser does not support HLS playback"
  );

  setStreamLoading(false);

  setStreamError(
    "Your browser does not support live stream playback."
  );

  return () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
}, [hostId, hlsUrl]);


  /**
   * Start video manually when autoplay is blocked
   */
  const handleVideoClick = async () => {
    const video = videoRef.current;

    if (!video) return;

    try {
      await video.play();

      setIsPlaying(true);
      setStreamError("");
    } catch (error) {
      console.error("Unable to start video:", error);
    }
  };

  /**
   * Send chat message
   */
  const handleSend = async () => {
    if (!msgText.trim()) return;

    await sendRoomMessage(msgText.trim());

    setMsgText("");
  };

  /**
   * Follow host
   */
  const handleFollowClick = async () => {
    if (isLoading || isFollowing || !host) return;

    setIsLoading(true);
    setIsFollowing(true);

    setFollowersCount((prev: number) => prev + 1);

    setShowFollow(true);

    try {
      const success = await handleFollow(host?.unique_id);

      if (!success) {
        throw new Error("Follow failed");
      }
    } catch (err) {
      console.error("Follow failed:", err);

      setIsFollowing(false);

      setFollowersCount((prev: number) =>
        Math.max(prev - 1, 0)
      );

      setShowFollow(false);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Keep followers count synchronized
   */
  useEffect(() => {
    if (host?.total_followers !== undefined) {
      setFollowersCount(host?.total_followers);
    }
  }, [host?.total_followers]);

  // if (!host) {
  //   return (
  //     <div className="flex items-center justify-center w-full h-[100dvh] bg-black text-white">
  //       Loading...
  //     </div>
  //   );
  // }

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-black">
      {/* ====================================================== */}
      {/* 🎥 STARMATE LIVE VIDEO                                 */}
      {/* ====================================================== */}

      <div
        className="absolute inset-0 bg-black"
        onClick={handleVideoClick}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          playsInline
          controls={false}
          poster={host?.profile_photo}
        />

        {/* Stream loading */}
        {streamLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />

              <p className="text-white text-sm">
                Connecting to live stream...
              </p>
            </div>
          </div>
        )}

        {/* Stream error */}
        {!streamLoading && streamError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 px-6">
            <div className="text-center">
              <p className="text-white text-sm">
                {streamError}
              </p>

              {!isPlaying && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVideoClick();
                  }}
                  className="mt-4 px-5 py-2 rounded-full bg-pink-600 text-white text-sm"
                >
                  ▶ Start Live
                </button>
              )}
            </div>
          </div>
        )}

        {/* LIVE badge */}
        {isPlaying && (
          <div className="absolute top-3 right-3 z-40">
            <div className="flex items-center gap-1 bg-red-600 px-3 py-1 rounded-full shadow-lg">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />

              <span className="text-white text-xs font-semibold">
                LIVE
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ====================================================== */}
      {/* 🔙 BACK BUTTON + VIEWER COUNT                          */}
      {/* ====================================================== */}

      <div className="absolute top-3 left-3 flex items-center gap-2 z-50">
        <button
          onClick={async () => {
            await handleExitRoom();
          }}
          className="
            p-2
            bg-black/60
            backdrop-blur-md
            rounded-full
            text-white
            shadow-lg
            active:scale-95
            transition
          "
        >
          <ArrowLeft size={18} />
        </button>

        <div
          className="
            flex
            items-center
            bg-black/60
            backdrop-blur-md
            rounded-full
            px-3
            py-1
            shadow-lg
          "
        >
          <Eye
            size={14}
            className="text-white mr-1"
          />

          <span className="text-white text-xs">
            {Math.max(onlineCount - 1, 0)} watching
          </span>
        </div>
      </div>

      {/* ====================================================== */}
      {/* 🎁 BLAST GIFTS                                         */}
      {/* ====================================================== */}

      <div className="absolute top-[56px] left-3 z-50">
        <BlastGiftOverlay
          hostId={host?.profile_id}
          gifts={blastGifts}
        />
      </div>

      {/* ====================================================== */}
      {/* 🗨 CHAT MESSAGES                                       */}
      {/* ====================================================== */}

      <div
        className="
          absolute
          bottom-40
          left-0
          w-full
          px-3
          space-y-2
          max-h-[40%]
          overflow-y-auto
          custom-scrollbar
          pointer-events-none
          z-50
        "
      >
        {messages.slice(-6).map(
          (msg: any, i: number) => (
            <div
              key={i}
              className="flex items-start gap-2 justify-start"
            >
              {msg.type === "gift" ? (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: 20,
                    scale: 0.9,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  transition={{
                    duration: 0.35,
                    ease: "easeOut",
                  }}
                  className="relative max-w-[85%]"
                >
                  {/* Glow */}
                  <div
                    className="
                      absolute
                      inset-0
                      rounded-2xl
                      blur-md
                      bg-gradient-to-r
                      from-pink-500/40
                      to-rose-400/40
                    "
                  />

                  {/* Gift card */}
                  <div
                    className="
                      relative
                      flex
                      items-center
                      gap-3
                      bg-gradient-to-r
                      from-pink-600/30
                      to-rose-500/30
                      border
                      border-pink-400/40
                      rounded-2xl
                      px-4
                      py-3
                      shadow-xl
                    "
                  >
                    {/* Gift image */}
                    <div className="relative">
                      <div
                        className="
                          absolute
                          inset-0
                          rounded-full
                          blur-md
                          bg-pink-400/70
                          animate-pulse
                        "
                      />

                      <img
                        src={msg.giftImage}
                        alt={msg.giftName}
                        className="
                          relative
                          w-10
                          h-10
                          rounded-full
                          border-2
                          border-pink-400
                          shadow-lg
                        "
                      />
                    </div>

                    {/* Gift info */}
                    <div className="flex flex-col text-white text-sm">
                      <span className="font-semibold">
                        🎁 {msg.giftName}

                        <span className="ml-2 text-xs text-pink-200">
                          💎 {msg.giftPrice}
                        </span>
                      </span>

                      <span className="text-xs text-pink-100/80 mt-0.5">
                        {msg.sender === "me"
                          ? "You sent a gift"
                          : `${msg.sender} sent a gift`}
                      </span>
                    </div>
                  </div>

                  {/* Sparkle */}
                  <span className="absolute -top-2 -right-2 text-lg animate-bounce">
                    ✨
                  </span>
                </motion.div>
              ) : (
                <p
                  className="
                    bg-black/40
                    text-white
                    text-[12px]
                    rounded-2xl
                    px-3
                    py-1
                    max-w-[70%]
                    shadow
                  "
                >
                  <strong className="text-pink-300">
                    {msg.sender}:
                  </strong>{" "}
                  {msg.text}
                </p>
              )}
            </div>
          )
        )}
      </div>

      {/* ====================================================== */}
      {/* 🎤 MIC USERS                                            */}
      {/* ====================================================== */}

      {micUsers.length > 0 && (
        <div className="absolute bottom-40 right-4 flex flex-col gap-3 z-50">
          {micUsers.map((user) => (
            <div
              key={user.id}
              className="flex flex-col items-center"
            >
              <div
                className="
                  w-16
                  h-16
                  rounded-full
                  overflow-hidden
                  shadow-md
                  border-2
                  bg-black
                  relative
                "
              >
                <img
                  src={user.photo}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />

                {user.isMute && (
                  <div className="absolute bottom-1 right-1 bg-white rounded-full p-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-green-600"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 0014 0h-2z" />
                    </svg>
                  </div>
                )}
              </div>

              <span className="text-white text-xs mt-1">
                {user.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ====================================================== */}
      {/* 🎮 BOTTOM CONTROLS                                     */}
      {/* ====================================================== */}

      <div
        className="
          absolute
          bottom-2
          left-0
          w-full
          px-4
          flex
          justify-between
          items-center
          z-50
        "
      >
        {/* Chat button */}
        <button
          onClick={() =>
            setShowChatInput((prev) => !prev)
          }
          className="p-3 bg-white/20 rounded-full"
        >
          💬
        </button>

        {/* Chat input */}
        {showChatInput ? (
          <div
            className="
              flex
              flex-1
              mx-3
              bg-black/60
              rounded-full
              px-4
              py-3
              items-center
            "
          >
            <input
              ref={inputRef}
              value={msgText}
              onChange={(e) =>
                setMsgText(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
              placeholder="Type a message..."
              className="
                flex-1
                bg-transparent
                text-white
                text-sm
                outline-none
                px-2
              "
              autoFocus
            />

            <button
              onClick={handleSend}
              className="
                bg-pink-600
                px-5
                py-2
                rounded-full
                text-white
                text-xs
                ml-2
              "
            >
              Send
            </button>
          </div>
        ) : (
          /* Host info */
          <div
            className="
              relative
              w-[230px]
              h-[50px]
              flex
              items-center
            "
          >
            <img
              src={host?.profile_photo}
              onClick={() => setShowProfile(true)}
              alt={host?.name}
              className="
                absolute
                left-2
                w-10
                h-10
                rounded-full
                border-2
                border-white
                z-10
                object-cover
              "
            />

            <AnimatePresence mode="wait">
              {!isFollowing && !showFollow ? (
                <motion.div
                  key="info"
                  initial={{
                    opacity: 0,
                    x: 20,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -20,
                  }}
                  transition={{
                    duration: 0.4,
                  }}
                  className="
                    flex
                    items-center
                    pl-14
                    pr-4
                    bg-black/40
                    rounded-full
                    w-full
                    h-full
                  "
                >
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">
                      {host?.name}
                    </p>

                    <p className="text-xs text-gray-300">
                      👥 {followersCount} followers
                    </p>
                  </div>

                  <button
                    onClick={handleFollowClick}
                    disabled={isLoading}
                    className="
                      bg-pink-600
                      px-3
                      py-1
                      rounded-full
                      text-white
                      text-xs
                      shadow
                    "
                  >
                    ➕
                  </button>
                </motion.div>
              ) : (
                <div
                  className="
                    flex
                    items-center
                    pl-14
                    pr-4
                    bg-black/40
                    rounded-full
                    w-full
                    h-full
                  "
                >
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">
                      {host?.name}
                    </p>

                    <p className="text-xs text-gray-300">
                      👥 {followersCount} followers
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Gift button */}
        {!showChatInput && (
          <button
            onClick={() =>
              setShowGiftDrawer(true)
            }
            className="
              p-3
              bg-white
              rounded-full
              shadow
            "
          >
            🎁
          </button>
        )}
      </div>

      {/* ====================================================== */}
      {/* 🎁 GIFT DRAWER                                          */}
      {/* ====================================================== */}

      <GiftDrawer
        isOpen={showGiftDrawer}
        onClose={() =>
          setShowGiftDrawer(false)
        }
        gifts={gifts}
        onTopUpClick={() => {
          setShowGiftDrawer(false);
          setShowTopUp(true);
        }}
        receiverId={host?.unique_id}
        onSendGift={(gift, quantity) =>
          handleSendGift(
            gift,
            quantity,
            "stream_gift"
          )
        }
        mode="stream"
      />

      {/* ====================================================== */}
      {/* 💰 TOP UP                                               */}
      {/* ====================================================== */}

      {showTopUp && (
        <TopUpDrawer
          isOpen={showTopUp}
          onClose={() =>
            setShowTopUp(false)
          }
        />
      )}

      {/* ====================================================== */}
      {/* 👤 PROFILE DRAWER                                       */}
      {/* ====================================================== */}

      <ProfileDrawer
        isOpen={showProfile}
        onClose={() =>
          setShowProfile(false)
        }
        profile={{
          photo:
            host?.avatar ??
            host?.profile_photo ??
            "",

          name: host?.name ?? "",

          bio: host?.country || "",

          earned:
            host?.total_earning || 0,

          followers:
            followersCount,

          is_following:
            isFollowing,

          unique_id:
            host?.unique_id ?? "",
        }}
        gifts={
          host?.total_gifts_received || []
        }
        onFollow={
          handleFollowClick
        }
      />
    </div>
  );
}
