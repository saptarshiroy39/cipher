"use client";

import { useEffect } from "react";

export default function Figlet() {
  useEffect(() => {
    const figletText = [
      "   ____ ___ ____  _   _ _____ ____  ",
      "  / ___|_ _|  _ \\| | | | ____|  _ \\ ",
      " | |    | || |_) | |_| |  _| | |_) |",
      " | |___ | ||  __/|  _  | |___|  _ < ",
      "  \\____|___|_|   |_| |_|_____|_| \\_\\",
    ].join("\n");

    console.log(
      `%c\n${figletText}\n`,
      "color: #5e96ff; font-family: monospace; white-space: pre; line-height: normal;",
    );
  }, []);

  return null;
}
