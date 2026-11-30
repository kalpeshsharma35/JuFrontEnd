import { useEffect, useRef } from "react";

declare global {
  interface Window {
    tcplayer?: any;   // ✅ v5 global
    TCPlayer?: any;   // fallback (older versions)
  }
}

type Props = {
  url: string;
  licenseUrl:string
  autoplay?: boolean;
};

export default function TCPlayerComponent({
  url,
  licenseUrl,
  autoplay = true,
}: Props) {
  // ❌ DO NOT use useId()
  const videoIdRef = useRef(`tcplayer_${Math.random().toString(36).slice(2)}`);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    const loadCss = () => {
      if (document.querySelector('link[href="/tcplayer/tcplayer.min.css"]'))
        return;

      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "/tcplayer/tcplayer.min.css"; // ✅ public path
      document.head.appendChild(css);
    };

    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }

        const script = document.createElement("script");
        script.src = src;
        script.async = false; // ✅ preserve execution order
        script.onload = () => resolve();
        script.onerror = reject;
        document.body.appendChild(script);
      });

    const initPlayer = async () => {
      try {
        loadCss();

        // ✅ MUST load HLS first
        await loadScript("/tcplayer/libs/hls.min.1.1.7.js");
        await loadScript("/tcplayer/tcplayer.v5.1.0.min.js");

        // ✅ Correct global for v5
        const Player = window.tcplayer || window.TCPlayer;

        if (!Player) {
          console.error("❌ tcplayer not found on window");
          return;
        }

        playerRef.current = Player(videoIdRef.current, {
          autoplay,
          controls: false,
          muted: false,
          loop: false,
          preload: "auto",
          licenseUrl,
          sources: [{ src: url }],
          playsinline: true,
        });
      } catch (err) {
        console.error("❌ Failed to initialize TCPlayer", err);
      }
    };

    initPlayer();

    return () => {
      playerRef.current?.dispose?.();
      playerRef.current = null;
    };
  }, [url, autoplay]);

  return (
    <video
      id={videoIdRef.current}
      className="absolute inset-0 w-full h-full object-cover"
      playsInline
      webkit-playsinline="true"
      preload="auto"
    />
  );
}
