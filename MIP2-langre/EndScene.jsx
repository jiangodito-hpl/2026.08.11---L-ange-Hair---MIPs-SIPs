import { useEffect } from "react";
import endSceneHtml from "../Assets/Endcard/Endscene2.html?raw";
import popPrizeSfx from "../Assets/sfx/Pop Prize 3.wav";

const handleEndSceneClick = () => {
  const mraid = window.mraid || {};
  const clickTarget =
    window.clickTag ||
    window.clickTag1 ||
    window.clickthrough ||
    window.clickThrough ||
    "";

  if (mraid.open && typeof mraid.open === "function") {
    if (clickTarget) mraid.open(clickTarget);
    else mraid.open();
    return;
  }

  window.open(clickTarget || "about:blank", "_blank", "noopener,noreferrer");
};

export const EndScene = () => {
  useEffect(() => {
    const audio = new Audio(popPrizeSfx);
    audio.volume = 0.3;
    audio.play().catch(() => { });

    return () => {
      audio.pause();
    };
  }, []);

  return (
    <>
      <iframe
        srcDoc={endSceneHtml}
        title="End Scene"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          border: 0,
          zIndex: 9999,
          background: "#060214",
          pointerEvents: "none",
        }}
      />
      <div
        role="button"
        aria-label="End scene clickthrough"
        onClick={handleEndSceneClick}
        onPointerDown={handleEndSceneClick}
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 10000,
          cursor: "pointer",
          background: "transparent",
        }}
      />
    </>
  );
};

export default EndScene;
