// Christmas decorations. Rendered only while `xmas` (lib/season.js) is true.
import React from "react";

/* A string of lights across the full width (top of the page, and above the footer wordmark). */
export const Garland = ({ className = "" }) => <div className={"xg " + className} aria-hidden="true"></div>;
