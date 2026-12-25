import { useCallback, useEffect, useState } from "react";

interface FullscreenState {
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

export function useFullscreen(): FullscreenState {
  const [nativeFs, setNativeFs] = useState<boolean>(() =>
    typeof document !== "undefined" ? Boolean(document.fullscreenElement) : false,
  );
  const [fallbackFs, setFallbackFs] = useState<boolean>(false);

  useEffect(() => {
    const handleChange = () => {
      const active = Boolean(document.fullscreenElement);
      setNativeFs(active);
      if (!active) {
        setFallbackFs(false);
      }
    };
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  // Allow Escape key to exit fallback fullscreen mode cleanly
  useEffect(() => {
    if (!fallbackFs) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFallbackFs(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fallbackFs]);

  const toggleFullscreen = useCallback(() => {
    if (nativeFs || fallbackFs) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setFallbackFs(false);
      return;
    }

    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
      docEl
        .requestFullscreen()
        .then(() => {
          setNativeFs(true);
        })
        .catch(() => {
          // Preview iframe may block native fullscreen API; use in-app full-screen layout
          setFallbackFs(true);
        });
    } else {
      setFallbackFs(true);
    }
  }, [nativeFs, fallbackFs]);

  return {
    isFullscreen: nativeFs || fallbackFs,
    toggleFullscreen,
  };
}
