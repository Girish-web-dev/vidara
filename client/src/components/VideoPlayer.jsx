import { useEffect, useRef } from "react";

let playerApi;

const loadPlayerApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (playerApi) return playerApi;

  playerApi = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      playerApi = undefined;
      reject(new Error("YouTube player could not be loaded."));
    };
    document.head.appendChild(script);
  });
  return playerApi;
};

const VideoPlayer = ({ videoId, title, onProgress }) => {
  const container = useRef(null);
  const progressCallback = useRef(onProgress);

  useEffect(() => {
    progressCallback.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const host = container.current;
    const mount = document.createElement("div");
    host.appendChild(mount);
    let player;
    let timer;
    let active = true;
    let lastProgress = -1;

    const report = () => {
      if (!player?.getDuration || !player?.getCurrentTime) return;
      const duration = player.getDuration();
      if (!duration) return;
      const progress = Math.min(100, Math.round((player.getCurrentTime() / duration) * 100));
      if (progress > 0 && progress !== lastProgress) {
        lastProgress = progress;
        progressCallback.current?.(progress);
      }
    };

    loadPlayerApi().then((YT) => {
      if (!active) return;
      player = new YT.Player(mount, {
        videoId,
        playerVars: { autoplay: 0, rel: 0, origin: window.location.origin },
        events: {
          onReady: (event) => event.target.getIframe().setAttribute("title", title),
          onStateChange: (event) => {
            window.clearInterval(timer);
            if (event.data === YT.PlayerState.PLAYING) {
              report();
              timer = window.setInterval(report, 15000);
            } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
              report();
            }
          }
        }
      });
    }).catch(() => {
      if (!active) return;
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      frame.title = title;
      frame.allowFullscreen = true;
      frame.className = "h-full w-full";
      host.replaceChildren(frame);
    });

    return () => {
      active = false;
      window.clearInterval(timer);
      report();
      player?.destroy();
      host.replaceChildren();
    };
  }, [videoId, title]);

  return <div ref={container} className="aspect-video overflow-hidden rounded-lg bg-black shadow-soft [&_iframe]:h-full [&_iframe]:w-full" />;
};

export default VideoPlayer;
