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
    { href: "/about", label: "About" },
    { href: "/resources", label: "Resources" },
    { href: "/contact", label: "Contact" },
  ];

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // Effect to detect screen size and reset menu state
  useEffect(() => {
    const handleResize = () => {
      const isNowDesktop = window.innerWidth > 1024;
      setIsDesktop(isNowDesktop);
      if (isNowDesktop) {
        setMenuOpen(false); // Always close mobile menu on desktop
      }
    };

    window.addEventListener("resize", handleResize);

    // Initial check to set correct state
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <nav className={styles.nav}>
      <div className={styles.navContainer}>
        <div className={styles.logoContainer}>
          <Image src={logo} alt="CPAL Logo" width={100} height={100} />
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
                onClick={() => {
                  router.push(link.href);
                }}
                className={`${styles.customMenuItem} ${
                  pathname === link.href ? styles.activeMenuItem : ""
                }`}
              >
                {link.label}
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
                {link.label}
              </Menu.Item>
            ))}
          </Menu>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
