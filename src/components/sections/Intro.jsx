import React from "react";
import { artistIntroImage } from "../../assets/images";

export function Intro() {
  return (
    <section id="intro" className="intro-section">
      <div className="intro-image-wrap">
        <img className="intro-image" src={artistIntroImage} alt="Portrait of the artist" />
      </div>
    </section>
  );
}
