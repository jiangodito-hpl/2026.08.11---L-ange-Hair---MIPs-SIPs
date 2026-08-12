import React from "react";
import { openClickthrough } from "./openClickthrough";

export const Cta = ({ className = "" }) => (
  <button
    type="button"
    className={`absolute left-1/2 bottom-[60px] z-20 w-[240px] -translate-x-1/2 animate-scale-pulse ${className}`}
    onClick={(event) => {
      event.stopPropagation();
      openClickthrough();
    }}
  ></button>
);
