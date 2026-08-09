import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

const getKeycapInfo = (key) => {
  // Width Mapping
  let widthClass = "flex-1";
  if (key === "space") widthClass = "w-[40%]";
  else if (key === "left shift" || key === "right shift") widthClass = "w-[12%]";
  else if (key === "tab" || key === "caps lock" || key === "return" || key === "delete") widthClass = "w-[8%]";
  else if (key === "command" || key === "option" || key === "control" || key === "fn" || key === "◀" || key === "▶" || key === "▲▼") widthClass = "w-[6%]";
  else if (key === "esc") widthClass = "w-[8%]";

  // Function row icons
  const fIcons = {
    F1: "🔅", F2: "🔆", F3: "█▄", F4: "🔍", F5: "🎙️",
    F6: "🌙", F7: "⏮", F8: "⏯", F9: "⏭", F10: "🔇",
    F11: "🔉", F12: "🔊"
  };

  if (fIcons[key]) {
    return { top: fIcons[key], bottom: key, widthClass };
  }

  // Number row stacked symbols
  const numStacked = {
    "~": { top: "~", bottom: "`" },
    "1": { top: "!", bottom: "1" },
    "2": { top: "@", bottom: "2" },
    "3": { top: "#", bottom: "3" },
    "4": { top: "$", bottom: "4" },
    "5": { top: "%", bottom: "5" },
    "6": { top: "^", bottom: "6" },
    "7": { top: "&", bottom: "7" },
    "8": { top: "*", bottom: "8" },
    "9": { top: "(", bottom: "9" },
    "0": { top: ")", bottom: "0" },
    "-": { top: "_", bottom: "-" },
    "=": { top: "+", bottom: "=" }
  };

  if (numStacked[key]) {
    return { ...numStacked[key], widthClass };
  }

  // Punctuation stacked symbols
  const pStacked = {
    "[": { top: "{", bottom: "[" },
    "]": { top: "}", bottom: "]" },
    "\\": { top: "|", bottom: "\\" },
    ";": { top: ":", bottom: ";" },
    "'": { top: "\"", bottom: "'" },
    ",": { top: "<", bottom: "," },
    ".": { top: ">", bottom: "." },
    "/": { top: "?", bottom: "/" }
  };

  if (pStacked[key]) {
    return { ...pStacked[key], widthClass };
  }

  // Modifiers stacked symbols
  const mStacked = {
    "fn": { top: "globe", bottom: "fn" },
    "control": { top: "⌃", bottom: "control" },
    "option": { top: "⌥", bottom: "option" },
    "command": { top: "⌘", bottom: "command" }
  };

  if (mStacked[key]) {
    return { ...mStacked[key], widthClass };
  }

  // Default keys (letters and word buttons)
  const bottomLabel = (key === "left shift" || key === "right shift") ? "shift" : key;
  return { top: null, bottom: bottomLabel, widthClass };
};

export const MacbookScroll = ({
  src,
  showGradient = false,
  title,
  badge,
}) => {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  const isVideo = typeof src === "string" && (
    src.endsWith(".mp4") ||
    src.endsWith(".webm") ||
    src.endsWith(".ogg") ||
    src.includes("video") ||
    src.startsWith("data:video/")
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Animated parameters for Macbook Scroll
  // Scale zooms in as we scroll to focus on the screen
  const scale = useTransform(scrollYProgress, [0, 0.75], [0.95, 1.2]);
  // Y position adjusts slightly upwards to align screen center
  const y = useTransform(scrollYProgress, [0, 0.75], [40, -20]);
  // RotateX represents the lid opening (tilted back initially, opens flat/forward as we scroll)
  const rotateX = useTransform(scrollYProgress, [0, 0.75], [60, 0]);

  // Keyboard base opacity fades out (retained longer at the start)
  const baseOpacity = useTransform(scrollYProgress, [0.5, 0.75], [1, 0]);

  // Terminal overlay fades out
  const terminalOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Title/text opacity fades out quickly as we scroll down to make room for the zooming laptop
  const textOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.22], [0, -30]);

  // Screen image/video fades in and scales up to fit
  const imageOpacity = useTransform(scrollYProgress, [0.1, 0.5], [0, 1]);
  const imageScale = useTransform(scrollYProgress, [0.1, 0.5], [0.85, 1]);

  // Peeking screenshot moves, scales and fades out
  const peekingOpacity = useTransform(scrollYProgress, [0.1, 0.75], [0.7, 0]);
  const peekingScale = useTransform(scrollYProgress, [0.1, 0.75], [0.95, 0.8]);
  const peekingY = useTransform(scrollYProgress, [0.1, 0.75], [240, 120]);

  // Keys layout for rendering MacBook Keyboard
  const keyRows = [
    // Row 1: Function keys
    ["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "⏻"],
    // Row 2: Numbers
    ["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "delete"],
    // Row 3: QWERTY
    ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
    // Row 4: ASDF
    ["caps lock", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"],
    // Row 5: ZXCV
    ["left shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "right shift"],
    // Row 6: Bottom row
    ["fn", "control", "option", "command", "space", "command", "option", "◀", "▲▼", "▶"]
  ];

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[140vh] flex flex-col items-center justify-start pt-8"
    >
      {/* Background glow and backdrop effects */}
      <div className="macbook-scroll-backdrop" aria-hidden="true">
        <div className="macbook-scroll-glow" />
        <div className="macbook-scroll-particles">
          <div className="macbook-scroll-particle particle-1" />
          <div className="macbook-scroll-particle particle-2" />
          <div className="macbook-scroll-particle particle-3" />
          <div className="macbook-scroll-particle particle-4" />
          <div className="macbook-scroll-particle particle-5" />
          <div className="macbook-scroll-particle particle-6" />
          <div className="macbook-scroll-particle particle-7" />
        </div>
      </div>
      {/* Title section — only rendered when a title prop is provided */}
      {title && (
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="absolute top-12 left-0 right-0 w-full text-center z-30 pointer-events-none"
        >
          <div className="pointer-events-auto max-w-4xl mx-auto px-4">
            {title}
          </div>
        </motion.div>
      )}


      {/* Sticky container that keeps the device pinned in view during scroll */}
      <div className="sticky top-[70vh] -translate-y-1/2 w-full max-w-7xl mx-auto flex flex-col items-center justify-start px-4 md:px-8 z-20">

        {/* Shared Container for Mockup */}
        <div className="relative w-full flex justify-center items-center">

          {/* 3D Perspective Wrapper */}
          <div
            className="w-full flex justify-center items-center relative z-10"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              style={{
                scale,
                y,
                rotateX,
                transformOrigin: "center bottom",
              }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-[760px] md:max-w-[960px] lg:max-w-[1120px] aspect-[16/10] flex flex-col items-center justify-end z-10"
            >

              {/* Screen Lid (Top Half) */}
              <div
                className="absolute inset-x-0 top-0 bottom-[28%] bg-[#08080c] rounded-2xl border-[3px] border-[#27272a] shadow-2xl flex flex-col overflow-hidden z-20"
                style={{
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.9)"
                }}
              >
                {/* Screen Bezel & Camera */}
                <div className="relative w-full h-5 flex items-center justify-center bg-[#0d0d11]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1e293b]" />
                </div>

                {/* Screen Display Area */}
                <div className="flex-1 w-full relative overflow-hidden bg-neutral-900">
                  {/* Terminal screen overlay with prompt and blinking block cursor */}
                  <motion.div
                    style={{ opacity: terminalOpacity }}
                    className="absolute inset-0 bg-[#050505] flex items-center justify-center z-10 pointer-events-none"
                  >
                    <div className="flex items-center gap-1 font-mono text-white text-base md:text-lg">
                      <span className="text-white font-bold">&gt;</span>
                      <motion.span
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: "steps(2)" }}
                        className="w-2.5 h-4 bg-white inline-block"
                      />
                    </div>
                  </motion.div>

                  {isVideo ? (
                    <motion.video
                      src={src}
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={{
                        opacity: imageOpacity,
                        scale: imageScale
                      }}
                      className="w-full h-full object-cover object-top rounded-b-md"
                    />
                  ) : (
                    <motion.img
                      src={src}
                      alt="LMS Dashboard"
                      style={{
                        opacity: imageOpacity,
                        scale: imageScale
                      }}
                      className="w-full h-full object-cover object-top rounded-b-md"
                    />
                  )}



                  {/* Dynamic Screen Gloss overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/3 to-white/10 pointer-events-none" />

                  {/* Soft glow matching screen reflection */}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-indigo-500/10 to-transparent pointer-events-none" />

                  {showGradient && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-transparent" />
                  )}
                </div>
              </div>

              {/* Laptop Base (Bottom Half) */}
              <motion.div
                style={{ opacity: baseOpacity }}
                className="w-full h-[28%] bg-gradient-to-b from-[#18181b] via-[#09090b] to-[#121214] rounded-t-lg rounded-b-[24px] border-t-2 border-neutral-700 relative z-10 flex flex-col justify-start p-2 pb-4 overflow-hidden"
              >
                {/* Sticker badge at the bottom-left of the palm rest */}
                <div className="absolute left-[6%] bottom-[12%] z-20 pointer-events-none">
                  {badge || (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-[9px] shadow-lg border border-emerald-400">
                      P
                    </div>
                  )}
                </div>

                {/* Keyboard under-glow bar radiating from bottom edge */}
                <div className="absolute left-[8%] right-[8%] top-[68%] h-2 bg-white/18 blur-[3.5px] rounded-full pointer-events-none z-0" />

                {/* Keycap Deck (Keyboard Area) */}
                <div className="w-[94%] mx-auto bg-[#020203] rounded-lg p-1.5 border border-neutral-900 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)] flex flex-col gap-1.5 relative z-10">
                  {keyRows.map((row, rIdx) => (
                    <div key={rIdx} className="flex justify-between w-full gap-1">
                      {row.map((key, kIdx) => {
                        const { top, bottom, widthClass } = getKeycapInfo(key);

                        if (key === "▲▼") {
                          return (
                            <div key={kIdx} className="w-[6%] flex flex-col gap-[1px]">
                              <div className="flex-1 rounded-[2px] bg-gradient-to-b from-[#18181b] to-[#0c0c0e] border border-neutral-700/80 shadow-[0_0_2px_rgba(255,255,255,0.18),0_1px_1px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                <span className="text-[3px] md:text-[5px] text-neutral-300 leading-none">▲</span>
                              </div>
                              <div className="flex-1 rounded-[2px] bg-gradient-to-b from-[#18181b] to-[#0c0c0e] border border-neutral-700/80 shadow-[0_0_2px_rgba(255,255,255,0.18),0_1px_1px_rgba(0,0,0,0.8)] flex items-center justify-center">
                                <span className="text-[3px] md:text-[5px] text-neutral-300 leading-none">▼</span>
                              </div>
                            </div>
                          );
                        }

                        if (key === "⏻") {
                          return (
                            <div
                              key={kIdx}
                              className="w-[6%] aspect-[2.6/1] md:aspect-[3/1] rounded-[3px] bg-gradient-to-b from-[#18181b] to-[#0c0c0e] border border-neutral-700/80 shadow-[0_0_2px_rgba(255,255,255,0.18),0_1.5px_2px_rgba(0,0,0,0.8)] flex items-center justify-center"
                            >
                              <div className="w-[85%] h-[85%] rounded-full bg-black border border-neutral-800 flex items-center justify-center shadow-[inset_0_1px_2.5px_rgba(0,0,0,0.9)]" />
                            </div>
                          );
                        }

                        const isUppercase = bottom && (bottom.length === 1 || bottom.startsWith("F") || bottom === "◀" || bottom === "▶");

                        return (
                          <div
                            key={kIdx}
                            className={`${widthClass} aspect-[2.6/1] md:aspect-[3/1] rounded-[3px] bg-gradient-to-b from-[#18181b] to-[#0c0c0e] border border-neutral-700/80 shadow-[0_0_3px_rgba(255,255,255,0.18),0_1.5px_2px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.03)] flex items-center justify-center`}
                          >
                            {key === "space" ? null : top ? (
                              <div className="flex flex-col items-center justify-center -space-y-0.5 leading-none py-0.5 pointer-events-none select-none w-full">
                                {top === "globe" ? (
                                  <svg className="w-[5px] h-[5px] md:w-[7px] md:h-[7px] text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    <path d="M2 12h20" />
                                  </svg>
                                ) : (
                                  <span className="text-[3px] md:text-[5px] text-neutral-400 font-sans">{top}</span>
                                )}
                                <span className={`text-[3px] md:text-[4.5px] text-neutral-300 font-sans font-medium tracking-tighter ${isUppercase ? "uppercase" : "lowercase"}`}>
                                  {bottom}
                                </span>
                              </div>
                            ) : (
                              <span className={`text-[4px] md:text-[7px] font-sans font-medium text-neutral-300 select-none tracking-tighter ${isUppercase ? "uppercase" : "lowercase"}`}>
                                {bottom}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Trackpad Area */}
                <div className="w-24 md:w-36 aspect-[4/2] bg-[#101012] border border-neutral-800/90 rounded-md mx-auto mt-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] relative">
                  <div className="absolute inset-x-0 top-0 h-[1px] bg-neutral-700/30" />
                </div>

                {/* Bottom Bezel Grip recess line */}
                <div className="absolute bottom-1 inset-x-0 h-1 bg-black/60 rounded-full mx-auto w-16" />
              </motion.div>

            </motion.div>
          </div>

        </div>



      </div>
    </div>
  );
};
