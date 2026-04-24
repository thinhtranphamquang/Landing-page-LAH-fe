import React from "react";

export function ViewMoreButton({ href, children = "View More" }) {
  return (
    <a className="view-more" href={href}>
      {children}
    </a>
  );
}
