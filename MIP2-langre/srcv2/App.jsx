import { useEffect, useRef, useState } from "react";
import useScaleUI from "./hooks/useScaleUI";
import useSound from "./hooks/useSound";
import EndScene from "./components/EndScene";
import { openClickthrough } from "./components/openClickthrough";
import logo from "./assets/img/logo.webp";
import header from "./assets/img/header.webp";
import promptText from "./assets/img/Looking for 15 people who loves challenges.webp";
import tapToSpin from "./assets/img/tap to spin.webp";
import congrats from "./assets/img/CONGRATULATIONS!.webp";
import youveGot from "./assets/img/YOU’VE GOT.webp";
import arrow from "./assets/img/arrow.webp";
import wheel from "./assets/img/Wheel.webp";
import clickHere from "./assets/img/clickhere.webp";
import hand from "./assets/img/Hand.webp";
import ray from "./assets/img/ray.webp";
import discount from "./assets/img/discount.webp";
import ctaImg from "./assets/img/cta.webp";
import spinSound from "./assets/sounds/spin.mp3";
import gamewinSound from "./assets/sounds/gamewin.mp3";
import endcardSound from "./assets/sounds/endcard.mp3";

// Wheel.webp is a 6-segment wheel alternating "64% DISCOUNT"/"Try Again!" clockwise
// from the top: discount segments are centered at 0° (top), 120°, 240°; "Try Again!"
// sits at 60°, 180°, 300°. The spin always lands on a discount angle.
const PRODUCT_ANGLES = [0, 120, 240];
const SPIN_TURNS = 6;

const App = () => {
  const { appRef, wrapperRef } = useScaleUI(1080, 1920);
  const [spinState, setSpinState] = useState("idle"); // idle | spinning | won
  const [wheelRotation, setWheelRotation] = useState(0);
  const [showEndScene, setShowEndScene] = useState(false);
  const spinAudioRef = useRef(null);
  const winAudioRef = useRef(null);
  const endcardAudioRef = useSound(endcardSound);

  useEffect(() => {
    spinAudioRef.current = new Audio(spinSound);
    winAudioRef.current = new Audio(gamewinSound);
  }, []);

  useEffect(() => {
    [clickHere, hand, congrats, youveGot, ray, discount, ctaImg].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const handleSpin = () => {
    if (spinState !== "idle") return;
    const targetAngle = PRODUCT_ANGLES[Math.floor(Math.random() * PRODUCT_ANGLES.length)];

    const desiredMod = (360 - targetAngle) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    const delta = ((desiredMod - currentMod) % 360 + 360) % 360;
    setWheelRotation((prev) => prev + SPIN_TURNS * 360 + delta);

    setSpinState("spinning");
    if (spinAudioRef.current) {
      spinAudioRef.current.currentTime = 0;
      spinAudioRef.current.play();
    }
  };

  const handleSpinEnd = () => {
    if (spinAudioRef.current) {
      spinAudioRef.current.pause();
    }

    setSpinState("won");
    if (winAudioRef.current) {
      winAudioRef.current.currentTime = 0;
      winAudioRef.current.play();
    }

    window.setTimeout(() => {
      setShowEndScene(true);
      if (endcardAudioRef.current) {
        endcardAudioRef.current.currentTime = 0;
        endcardAudioRef.current.play();
      }
    }, 2500);
  };

  if (showEndScene) {
    return <EndScene />;
  }

  return (
    <main className="relative h-dvh w-full overflow-visible bg-black">
      <div ref={wrapperRef} className="relative h-dvh w-full overflow-hidden bg-black">
        <div className="absolute left-[var(--ui-left,0px)] top-[var(--ui-top,0px)] h-[var(--ui-height,1920px)] w-[var(--ui-width,1080px)]">
          <div
            ref={appRef}
            className="absolute left-0 top-0 h-[1920px] w-[1080px] origin-top-left scale-[var(--ui-scale,1)] overflow-visible bg-black"
          >
            <img
              src={logo}
              alt="Memowrite"
              className="absolute left-[309px] top-[118px] z-30 w-[462px] select-none"
              draggable="false"
            />

            {spinState === "won" ? (
              <>
                <img
                  src={ray}
                  alt=""
                  className="absolute left-1/2 top-[1068px] z-10 h-[2800px] w-[3000px] max-w-none -translate-x-1/2 -translate-y-1/2 select-none animate-ray"
                  draggable="false"
                />
                <img
                  src={congrats}
                  alt="Congratulations!"
                  className="absolute left-1/2 top-[330px] z-20 w-[760px] -translate-x-1/2 select-none animate-slide-in"
                  draggable="false"
                />
                <img
                  src={youveGot}
                  alt="You've got"
                  className="absolute left-1/2 top-[595px] z-20 w-[815px] -translate-x-1/2 select-none animate-slide-in [animation-delay:120ms]"
                  draggable="false"
                />
                <img
                  src={discount}
                  alt="64% discount"
                  className="absolute left-1/2 top-[745px] z-20 w-[1000px] -translate-x-1/2 select-none animate-fade-scale-in"
                  draggable="false"
                />
                <button
                  type="button"
                  className="absolute left-1/2 bottom-[95px] z-20 w-[423px] -translate-x-1/2 animate-scale-pulse"
                  onClick={(event) => {
                    event.stopPropagation();
                    openClickthrough();
                  }}
                >
                  <img
                    src={ctaImg}
                    alt="Order now"
                    className="w-full select-none"
                    draggable="false"
                  />
                </button>
              </>
            ) : (
              <>
                <img
                  src={header}
                  alt="Notes"
                  className="absolute left-[60px] top-[181px] z-20 w-[959px] select-none"
                  draggable="false"
                />
                <img
                  src={promptText}
                  alt="Looking for 15 people who loves challenges"
                  className="absolute left-[140px] top-[380px] z-20 w-[800px] select-none"
                  draggable="false"
                />
                <img
                  src={tapToSpin}
                  alt="Tap to spin"
                  className="absolute left-[127px] top-[605px] z-20 w-[827px] select-none"
                  draggable="false"
                />
              </>
            )}

            {spinState !== "won" && (
              <>
                <img
                  src={wheel}
                  alt="Prize wheel"
                  onTransitionEnd={(event) => {
                    if (event.propertyName === "rotate") handleSpinEnd();
                  }}
                  style={{ rotate: `${wheelRotation}deg` }}
                  className="absolute left-1/2 top-[385px] z-10 w-[2353px] max-w-none -translate-x-1/2 select-none transition-[rotate] duration-[2234ms] ease-out"
                  draggable="false"
                />

                <div className="absolute left-1/2 top-[876px] z-[11] h-[36px] w-[36px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black" />

                <img
                  src={arrow}
                  alt=""
                  className="absolute left-1/2 top-[813px] z-[12] w-[125px] -translate-x-1/2 select-none"
                  draggable="false"
                />

                <button
                  type="button"
                  aria-label="Tap to spin"
                  disabled={spinState !== "idle"}
                  className="absolute left-1/2 top-[1478px] z-20 h-[390px] w-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleSpin();
                  }}
                >
                  <img
                    src={clickHere}
                    alt=""
                    className="pointer-events-none absolute left-1/2 top-1/2 w-[520px] -translate-x-1/2 -translate-y-1/2 select-none"
                    draggable="false"
                  />
                </button>

                {spinState === "idle" && (
                  <img
                    src={hand}
                    alt=""
                    className="pointer-events-none absolute left-[720px] top-[1545px] z-[24] w-[180px] -translate-x-1/2 -translate-y-1/2 select-none animate-hand-tap"
                    draggable="false"
                  />
                )}

                <button
                  type="button"
                  aria-label="Open offer"
                  className="absolute left-[329px] top-[1698px] z-20 h-[135px] w-[423px] animate-scale-pulse"
                  onClick={(event) => {
                    event.stopPropagation();
                    openClickthrough();
                  }}
                >
                  <img
                    src={ctaImg}
                    alt="Order now"
                    className="w-full select-none"
                    draggable="false"
                  />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default App;
