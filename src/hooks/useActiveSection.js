import { useEffect, useState } from "react";

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState("intro");

  useEffect(() => {
    const sectionElements = document.querySelectorAll("main section[id]");
    if (!sectionElements.length) {
      return undefined;
    }

    const visibleSections = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleSections.delete(entry.target.id);
          }
        });

        let nextSection = "intro";
        let maxRatio = 0;

        visibleSections.forEach((ratio, id) => {
          if (ratio >= maxRatio) {
            maxRatio = ratio;
            nextSection = id;
          }
        });

        setActiveSection(nextSection);
      },
      {
        rootMargin: "-15% 0px -35% 0px",
        threshold: [0.2, 0.35, 0.5, 0.7],
      },
    );

    sectionElements.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return activeSection;
}
