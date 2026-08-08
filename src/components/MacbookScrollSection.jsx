import React from "react";
import { MacbookScroll } from "./ui/macbook-scroll";
import defaultScreenshot from "../../images/hero_bg.png";

export function MacbookScrollSection() {
  return (
    <section className="macbook-section-wrapper">
      {/* Background glow/effect layer */}
      <div className="macbook-section-glow-layer">
        <div className="macbook-section-glow-orb" />
      </div>

      {/* Foreground: the scroll-animated Macbook */}
      <MacbookScroll
        title={
          <span className="macbook-section-title-text">
            Your invisible AI interview copilot. <br /> See it in action.
          </span>
        }
        src={defaultScreenshot}
        showGradient={false}
      />
    </section>
  );
}
