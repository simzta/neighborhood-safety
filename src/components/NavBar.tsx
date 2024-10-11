"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "antd";
import Image from "next/image";
import logo from "public/images/logo-cpal-white.svg";
import styles from "../styles/NavBar.module.css";

const NavBar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  const links = [
    { href: "/", label: "Home" },
    {
      href: "https://childpovertyactionlab.org/",
      label: "About",
      target: "_blank",
      rel: "noopener noreferrer",
    },
    {
      href: "https://github.com/childpovertyactionlab/",
      label: "Resources",
      target: "_blank",
      rel: "noopener noreferrer",
    },
    {
      href: "https://childpovertyactionlab.github.io/cpaldirectory/#:~:text=If%20you%E2%80%99d%20like%20to%20set%20up%20a%20time%20to%20ask%20any%20data%20questions%20or%20need%20some%20help%20brainstorming%20come%20to%20our%20office%20hours!",
      label: "Contact",
      target: "_blank",
      rel: "noopener noreferrer",
    },
  ];

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    const handleResize = () => {
      const isNowDesktop = window.innerWidth > 1024;
      setIsDesktop(isNowDesktop);
      if (isNowDesktop) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <nav className={styles.nav}>
      <div className={styles.navContainer}>
        <div className={styles.logoContainer}>
          <a href="/">
            <Image src={logo} alt="CPAL Logo" width={100} height={100} />
          </a>
          <span className={styles.logoText}>CHILD POVERTY ACTION LAB</span>
        </div>

        {/* Hamburger icon for mobile */}
        {!isDesktop && (
          <div className={styles.hamburger} onClick={toggleMenu}>
            <div></div>
            <div></div>
            <div></div>
          </div>
        )}

        {/* Desktop menu - Always visible on desktop */}
        {isDesktop && (
          <Menu
            className={`${styles.customMenu}`}
            mode="horizontal"
            selectedKeys={[pathname || ""]}
          >
            {links.map((link) => (
              <Menu.Item
                key={link.href}
                className={`${styles.customMenuItem} ${
                  pathname === link.href ? styles.activeMenuItem : ""
                }`}
              >
                <a
                  href={link.href}
                  target={link.target}
                  rel={link.rel}
                  onClick={(e) => e.stopPropagation()} // Prevent default navigation
                >
                  {link.label}
                </a>
              </Menu.Item>
            ))}
          </Menu>
        )}

        {/* Mobile menu - Only visible when `menuOpen` is true */}
        {!isDesktop && menuOpen && (
          <Menu
            className={`${styles.customMenu} ${styles.menuOpen}`}
            mode="inline"
            selectedKeys={[pathname || ""]}
          >
            {links.map((link) => (
              <Menu.Item
                key={link.href}
                onClick={() => {
                  router.push(link.href);
                  setMenuOpen(false); // Close the menu after clicking a link
                }}
                className={`${styles.customMenuItem} ${
                  pathname === link.href ? styles.activeMenuItem : ""
                }`}
              >
                <a href={link.href} target={link.target} rel={link.rel}>
                  {link.label}
                </a>
              </Menu.Item>
            ))}
          </Menu>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
