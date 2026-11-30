import TRTC from "trtc-sdk-v5";

// Singleton TRTC client
let trtc: any = null;
let eventHandlers: Record<string, Function> = {};

export function initTRTC(sdkAppId: number, userId: string, userSig: string) {
  if (!trtc) {
    trtc = TRTC.create();

    // ✅ Enable volume event every 500ms (still works in background)
    trtc.enableAudioVolumeEvaluation(500, true);

    registerDefaultEvents();
  }
  return trtc;
}

export function onTrtcEvent(event: string, handler: Function) {
  eventHandlers[event] = handler;
}

function registerDefaultEvents() {
  trtc.on(
    TRTC.EVENT.REMOTE_VIDEO_AVAILABLE,
    ({ userId, streamType }: { userId: string; streamType: string }) => {
      eventHandlers["remote-video"]?.({ userId, streamType });
    }
  );

  trtc.on(TRTC.EVENT.REMOTE_USER_EXIT, ({ userId }: { userId: string }) => {
    eventHandlers["remote-exit"]?.({ userId });
  });

  trtc.on(TRTC.EVENT.KICKED_OUT, (error: any) => {
    eventHandlers["kicked-out"]?.(error);
  });

  // ✅ Fixed: Batch volumes into an array
  trtc.on(TRTC.EVENT.AUDIO_VOLUME, (event: { result: any[] }) => {
    // console.log("Volume event",event)
    if (!event.result || !event.result.length) return;

    const mapped = event.result.map(
      ({ userId, volume }: { userId: string; volume: number }) => ({
        isMe: userId === "", // empty string = local mic
        userId,
        volume,
      })
    );

    eventHandlers["volume"]?.(mapped); // now always sends an ARRAY
  });
}

export default trtc;
