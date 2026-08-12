import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import logo from "./Assets/LOGO.webp";
import ctaBtn from "./Assets/CTA.webp";
import saleVector from "./Assets/Vector 1.webp";
import correctSfx from "./Assets/sfx/Correct 2.mp3";
import popPrizeSfx from "./Assets/sfx/Pop Prize 3.mp3";
import clickSfx from "./Assets/sfx/click.mp3";
import EndScene from "./components/EndScene";
import { Scene1 } from "./components/Scene1";
import { NOTE_OPTIONS } from "./components/noteOptions";
import { openClickThrough } from "./utils/mraid";
import useScaleUI from "./hooks/useScaleUI";
import { unlockSound, useSound } from "./hooks/useSound";

const MotionDiv = motion.div;
const MotionButton = motion.button;

function App() {
  const baseW = 420;
  const baseH = 820;

  const { appRef, wrapperRef } = useScaleUI(baseW, baseH);
  const [showEndScene, setShowEndScene] = useState(false);
  const [selectedNote, setSelectedNote] = useState(NOTE_OPTIONS[0]);
  const hasCompletedRef = useRef(false);
  const hasPlayedCorrectSfxRef = useRef(false);
  const endSceneTimerRef = useRef(null);
  const { play: playCorrectSfx } = useSound(correctSfx, 0.3);

  useEffect(() => {
    return () => {
      if (endSceneTimerRef.current) {
        clearTimeout(endSceneTimerRef.current);
      }
    };
  }, []);

  // correctSfx and popPrizeSfx both have their real, audible .play() fired
  // later from non-gesture call stacks (scratch-complete can resolve inside
  // a pointermove handler; the end-scene prize sound fires from a setTimeout).
  // Unlock both here, in the pointerdown handler, so iOS treats them as
  // already-interacted-with by the time those later calls happen.
  const handleFirstInteraction = useCallback(() => {
    unlockSound(correctSfx, 0.3);
    unlockSound(popPrizeSfx, 0.3);
    unlockSound(clickSfx, 1);
  }, []);

  const handleScratchComplete = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    if (!hasPlayedCorrectSfxRef.current) {
      hasPlayedCorrectSfxRef.current = true;
      playCorrectSfx();
    }

    if (endSceneTimerRef.current) {
      clearTimeout(endSceneTimerRef.current);
    }

    endSceneTimerRef.current = setTimeout(() => {
      setShowEndScene(true);
      endSceneTimerRef.current = null;
    }, 2000); // 2 seconds delay
  }, [playCorrectSfx]);

  const handleClickAction = () => openClickThrough();

  return (
    <>
      {showEndScene && <EndScene selectedNote={selectedNote} />}
      <div
        ref={wrapperRef}
        className={`app-wrapper relative h-dvh w-full overflow-hidden ${showEndScene ? "hidden" : ""}`}
      >
        <div className="app-frame">
          <div
            ref={appRef}
            className="app flex relative"
            style={{
              width: 420,
              height: 820,
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Panel 1 (Top Panel in Portrait) */}
            <div className="w-full flex flex-col items-center">
              {/* Logo and Title Group */}
              <div className="hero-header flex w-full flex-col items-center">
                {/* Logo */}
                <MotionDiv
                  className="mt-[5%] flex w-full justify-center"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                >
                  <img
                    src={logo}
                    alt="Logo"
                    className="w-[20%] mt-[1%] mb-[1%] object-contain mx-auto"
                  />
                </MotionDiv>

                {/* Title */}
                <MotionDiv
                  className="back-school-title"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
                >
                  <div className="back-school-copy">BACK TO SCHOOL</div>
                  <div className="sale-row">
                    <div className="sale-copy">Sale</div>
                    <img src={saleVector} alt="" className="sale-vector" />
                  </div>
                </MotionDiv>
              </div>

              {/* Scratch gameplay container */}
              <div className="w-full flex justify-center">
                <Scene1
                  onScratchComplete={handleScratchComplete}
                  onFirstInteraction={handleFirstInteraction}
                  onNoteSelected={setSelectedNote}
                  isLandscape={false}
                />
              </div>
            </div>

            {/* CTA Button for Portrait (Absolute positioned at the bottom) */}
            <div className="absolute bottom-[5.5%] left-0 right-0 z-20 flex justify-center">
              <MotionButton
                type="button"
                className="w-[68%] cursor-pointer"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                onClick={handleClickAction}
              >
                <img src={ctaBtn} alt="Download Now" className="w-full mx-auto" />
              </MotionButton>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
