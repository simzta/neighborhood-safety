"use client";

import React, { useState, useEffect } from "react";
import styles from "../styles/Footer.module.css";

const Footer: React.FC = () => {
  const [hasShadow, setHasShadow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const isBottom =
        scrollPosition >= document.documentElement.scrollHeight - 1;
      setHasShadow(!isBottom && window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <footer className={`${styles.footer} ${hasShadow ? styles.shadow : ""}`}>
      <div className={styles.footerContainer}>
        <p className={styles.footerText}>
          &copy; CPAL {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
