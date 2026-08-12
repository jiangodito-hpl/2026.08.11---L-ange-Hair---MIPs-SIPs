export const openClickthrough = () => {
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
