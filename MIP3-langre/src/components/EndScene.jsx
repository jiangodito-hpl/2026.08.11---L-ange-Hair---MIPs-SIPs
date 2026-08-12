import endSceneHtml from "../Assets/Endcard/end2.html?raw";
import popPrizeSfx from "../Assets/sfx/Pop Prize 3.mp3";
import { useEffect } from "react";
import { useSound } from "../hooks/useSound";
import { openClickThrough } from "../utils/mraid";

const handleEndSceneClick = () => openClickThrough();

export const EndScene = () => {
  const { play: playPopPrizeSfx } = useSound(popPrizeSfx, 0.3);

  useEffect(() => {
    playPopPrizeSfx();
  }, [playPopPrizeSfx]);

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
