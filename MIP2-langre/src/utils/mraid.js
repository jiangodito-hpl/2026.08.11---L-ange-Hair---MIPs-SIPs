export const getClickTarget = () =>
  window.clickTag ||
  window.clickTag1 ||
  window.clickthrough ||
  window.clickThrough ||
  "";

export const openClickThrough = (clickTarget = getClickTarget()) => {
  const mraid = window.mraid;

  if (mraid && typeof mraid.open === "function") {
    const openWithMraid = () => {
      if (clickTarget) {
        mraid.open(clickTarget);
      } else {
        mraid.open();
      }
    };

    if (
      typeof mraid.getState === "function" &&
      mraid.getState() === "loading" &&
      typeof mraid.addEventListener === "function"
    ) {
      const handleReady = () => {
        if (typeof mraid.removeEventListener === "function") {
          mraid.removeEventListener("ready", handleReady);
        }
        openWithMraid();
      };

      mraid.addEventListener("ready", handleReady);
      return;
    }

    openWithMraid();
    return;
  }

  window.open(clickTarget || "about:blank", "_blank", "noopener,noreferrer");
};
