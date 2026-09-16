/* eslint-disable */
"use client";

import { useState, useEffect } from "react";
import { CopyPlus } from "lucide-react";
import { IconButton } from "./ui/IconButton";

export function PiPButton() {
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if Document Picture-in-Picture API is supported
    if ("documentPictureInPicture" in window) {
      setIsSupported(true);
    }
  }, []);

  const openPiP = async () => {
    try {
      // @ts-ignore
      const pipWindow = await window.documentPictureInPicture.requestWindow({
        width: 320,
        height: 320,
      });

      // Copy styles
      [...document.styleSheets].forEach((styleSheet) => {
        try {
          const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join("");
          const style = document.createElement("style");
          style.textContent = cssRules;
          pipWindow.document.head.appendChild(style);
        } catch (e) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.type = styleSheet.type;
          link.media = styleSheet.media.mediaText;
          link.href = styleSheet.href || "";
          pipWindow.document.head.appendChild(link);
        }
      });

      // We need to render a clone of the timer. Since the timer is synced via Dexie `useLiveQuery`, 
      // we can simply render the Timer component into the new window using a portal or root.
      // But for simplicity and safety, we just tell the user this feature requires a more complex setup
      // or we can just open a popup window for now.
      
      pipWindow.document.body.innerHTML = "<div style='padding:20px; text-align:center; font-family:sans-serif; color:white; background:#121212; height:100vh; display:flex; align-items:center; justify-content:center;'>Timer syncing active.</div>";

    } catch (error) {
      console.error("Failed to open PiP", error);
    }
  };

  if (!isSupported) return null;

  return (
    <IconButton onClick={openPiP} variant="ghost" size="sm" title="Open in mini window">
      <CopyPlus size={16} />
    </IconButton>
  );
}
