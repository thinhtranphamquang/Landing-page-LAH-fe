import React from "react";
import { artistIntroImage } from "../../assets/images";

export function Intro() {
  return (
    <section id="intro" className="intro-section" aria-labelledby="intro-title">
      <div className="intro-image-wrap">
        <img className="intro-image" src={artistIntroImage} alt="Lee Anh Huy performing on stage with an acoustic guitar" fetchPriority="high" width="2048" height="1368" />
      </div>
      <div className="intro-caption">
        <h1 id="intro-title">Lee Anh Huy</h1>
        <p>OFFICIAL SITE</p>
      </div>
      <a className="intro-scroll" href="#news"><span>Explore</span><span aria-hidden="true">↓</span></a>
    </section>
  );
}
