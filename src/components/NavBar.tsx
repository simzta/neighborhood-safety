"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import logo from "public/images/logo-cpal-white.svg";
import styles from "../styles/NavBar.module.css";

const NavBar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasShadow, setHasShadow] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const links = [
    { href: "/", label: "Home" },
    { href: "https://childpovertyactionlab.org/", label: "About" },
    { href: "https://github.com/childpovertyactionlab/", label: "Resources" },
    // {
    //   href: "https://childpovertyactionlab.github.io/cpaldirectory/#:~:text=For%20any%20other%20questions%2C%20please%20contact%20our%20team%20at%20(analytics%40childpovertyactionlab.org).",
    //   label: "Contact",
    // },
  ];

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMenuOpen(false);
      }
    };

    const handleScroll = () => {
      setHasShadow(window.scrollY > 0);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll);
    handleResize();

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav className={`${styles.nav} ${hasShadow ? styles.shadow : ""}`}>
      <div className={styles.navContainer} ref={menuRef}>
        <div className={styles.logoContainer}>
          <a href="/">
            <Image src={logo} alt="CPAL Logo" width={50} height={50} />
          </a>
          <span className={styles.logoText}>CHILD POVERTY ACTION LAB</span>
        </div>

        <div
          className={`${styles.hamburger} ${
            menuOpen ? styles.hamburgerOpen : ""
          }`}
          onClick={toggleMenu}
        >
          <div></div>
          <div></div>
          <div></div>
        </div>

        <div className={`${styles.menu} ${menuOpen ? styles.menuOpen : ""}`}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={styles.menuItem}
              target={link.label === "Home" ? "_self" : "_blank"}
              rel={link.label === "Home" ? undefined : "noopener noreferrer"}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
