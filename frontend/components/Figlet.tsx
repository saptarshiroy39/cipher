"use client";

import { useEffect } from "react";

export default function Figlet() {
  useEffect(() => {
    const figletText = [
      " ____    ______   ____    __  __  ____    ____       ",
      "/\\  _`\\ /\\__  _\\ /\\  _`\\ /\\ \\/\\ \\/\\  _`\\ /\\  _`\\     ",
      "\\ \\ \\/\\_\\/_/\\ \\/ \\ \\ \\L\\ \\ \\ \\_\\ \\ \\ \\L\\_\\ \\ \\L\\ \\   ",
      " \\ \\ \\/_/_ \\ \\ \\  \\ \\ ,__/\\ \\  _  \\ \\  _\\L\\ \\ ,  /   ",
      "  \\ \\ \\L\\ \\ \\_\\ \\__\\ \\ \\/  \\ \\ \\ \\ \\ \\ \\L\\ \\ \\ \\\\ \\  ",
      "   \\ \\____/ /\\_____\\\\ \\_\\   \\ \\_\\ \\_\\ \\____/\\ \\_\\ \\_\\",
      "    \\/___/  \\/_____/ \\/_/    \\/_/\\/_/\\/___/  \\/_/\\/ /",
    ].join("\n");

    console.log(
      `%c\n${figletText}\n`,
      "color: #5e96ff; font-family: monospace; white-space: pre; line-height: normal;",
    );
  }, []);

  return null;
}
