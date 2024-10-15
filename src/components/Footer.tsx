"use client";

import React from "react";

const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: "var(--color-primary)",
        color: "white",
        padding: "16px",
      }}
    >
      <div
        style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}
      >
        <p>
          &copy; {new Date().getFullYear()} Child Poverty Action Lab. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
