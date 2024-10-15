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
          &copy; CPAL 2024
          <a
            href="https://childpovertyactionlab.org/terms-of-use"
            className={styles.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {" "}
            Terms of Use
          </a>
          <a
            href="https://childpovertyactionlab.org/privacy-policy"
            className={styles.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {" "}
            Privacy Policy
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
