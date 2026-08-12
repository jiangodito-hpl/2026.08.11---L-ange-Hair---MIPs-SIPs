import sipHtml from "../Endscene/Endscene.html?raw";
import { openClickthrough } from "./openClickthrough";

const bridgeScript = `
<script>
  try {
    window.mraid = parent.mraid || window.mraid;
    window.clickTag = parent.clickTag || window.clickTag;
    window.clickTag1 = parent.clickTag1 || window.clickTag1;
    window.clickthrough = parent.clickthrough || window.clickthrough;
    window.clickThrough = parent.clickThrough || window.clickThrough;
  } catch (error) {}
</script>`;
const sipHtmlWithBridge = sipHtml.replace("</head>", `${bridgeScript}</head>`);

const EndScene = () => {
  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <iframe
        title="End card"
        srcDoc={sipHtmlWithBridge}
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        className="absolute inset-0 h-full w-full border-0"
      />

      <button
        type="button"
        aria-label="Open offer"
        className="absolute inset-0 z-30 h-full w-full"
        onClick={openClickthrough}
      ></button>
    </div>
  );
};

export default EndScene;
