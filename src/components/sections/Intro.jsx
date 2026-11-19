import React from "react";
import { artistIntroImage, artistIntroPortrait } from "../../assets/images";
import { portraitHeroMedia } from "../../assets/heroConfig";

export function Intro() {
  return (
    <section id="intro" className="intro-section" aria-labelledby="intro-title">
      <div className="intro-image-wrap">
        <picture className="intro-picture">
          <source media={portraitHeroMedia} srcSet={artistIntroPortrait} type="image/webp" />
          <img className="intro-image" src={artistIntroImage} alt="Lee Anh Huy performing on stage with an acoustic guitar" fetchPriority="high" width="2048" height="1368" />
        </picture>
      </div>
      <h1 id="intro-title" className="intro-title">Lee Anh Huy</h1>
    </section>
  );
}
