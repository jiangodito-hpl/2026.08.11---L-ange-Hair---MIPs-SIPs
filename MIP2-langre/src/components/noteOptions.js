import sn1Img from "../Assets/SN 1.webp";
import sn2Img from "../Assets/SN 2.webp";
import sn3Img from "../Assets/SN 3.webp";
import sn4Img from "../Assets/SN 4.webp";
import cardGreenImg from "../Assets/stickyNoteCard/1.webp";
import cardBlueImg from "../Assets/stickyNoteCard/2.webp";
import cardPinkImg from "../Assets/stickyNoteCard/3.webp";
import cardYellowImg from "../Assets/stickyNoteCard/4.webp";

export const NOTE_OPTIONS = [
  { id: "yellow", src: sn1Img, coverSrc: cardYellowImg, className: "rotate-3", confetti: ["#f6ff70", "#fff2a8", "#1f2438"] },
  { id: "pink", src: sn2Img, coverSrc: cardPinkImg, className: "-rotate-1", confetti: ["#ffc0dc", "#ff7fb2", "#1f2438"] },
  { id: "blue", src: sn3Img, coverSrc: cardBlueImg, className: "-rotate-3", confetti: ["#9fe5f2", "#57c7df", "#1f2438"] },
  { id: "green", src: sn4Img, coverSrc: cardGreenImg, className: "rotate-1", confetti: ["#b8ff68", "#7ddd35", "#1f2438"] },
];
