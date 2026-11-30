import React, { useRef, useEffect } from "react";
import Hls from "hls.js";

// Shared AudioContext for all players
const audioCtx = new (window.AudioContext ||
  (window as any).webkitAudioContext)();

interface RtmpPlayerProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  url?: string;
  onVolume?: (vol: number, speaking: boolean) => void; // volume callback with speaking status
  speakThreshold?: number; // optional threshold
  logThrottle?: number; // optional throttle for console logs
}

export const RtmpPlayer: React.FC<RtmpPlayerProps> = ({
  url,
  onVolume,
  speakThreshold = 5,
  logThrottle = 500,
  ...props
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSpeakingRef = useRef(false);
  const lastLogTimeRef = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;

    let hls: Hls | null = null;

    // --- HLS setup ---
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
    } else if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        liveSyncDuration: 1,
        maxBufferLength: 1,
        backBufferLength: 0,
      });
      hls.loadSource(url);
      hls.attachMedia(video);

      // auto-recover on errors
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn("Network error, retrying...");
              hls?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn("Media error, recovering...");
              hls?.recoverMediaError();
              break;
            default:
              hls?.destroy();
              break;
          }
        }
      });
    }

    // --- Volume detection ---
    if (onVolume && !video.dataset.audioConnected) {
      try {
        const source = audioCtx.createMediaElementSource(video);
        const analyser = audioCtx.createAnalyser();
        source.connect(analyser);
        analyser.connect(audioCtx.destination);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(dataArray);
          const avg =
            dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

          const speaking = avg > speakThreshold;

          // Only call callback if speaking status changes
          if (speaking !== lastSpeakingRef.current) {
            onVolume(avg, speaking);
            lastSpeakingRef.current = speaking;

            // throttled log
            const now = Date.now();
            if (now - lastLogTimeRef.current > logThrottle) {
              console.log(`Volume: ${avg.toFixed(2)}, Speaking:`, speaking);
              lastLogTimeRef.current = now;
            }
          }

          requestAnimationFrame(tick);
        };
        tick();

        video.dataset.audioConnected = "true";
      } catch (err) {
        console.warn(
          "Failed to connect AudioContext (already connected?):",
          err
        );
      }
    }

    return () => {
      hls?.destroy();
    };
  }, [url, onVolume, speakThreshold, logThrottle]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      // muted // important for autoplay
      {...props}
    />
  );
};
