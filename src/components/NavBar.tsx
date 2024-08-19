"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "antd";
import Image from "next/image";
import logo from "public/images/logo-cpal-white.svg";
import styles from "../styles/NavBar.module.css";

const NavBar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/resources", label: "Resources" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav className={styles.nav}>
      <div className={styles.navContainer}>
        <div className={styles.logoContainer}>
          <Image src={logo} alt="CPAL Logo" width={100} height={100} />
          <span className={styles.logoText}>CHILD POVERTY ACTION LAB</span>
        </div>
        <Menu
          className={styles.customMenu}
          mode="horizontal"
          selectedKeys={[pathname || ""]}
        >
          {links.map((link) => (
            <Menu.Item
              key={link.href}
              onClick={() => router.push(link.href)}
              className={`${styles.customMenuItem} ${
                pathname === link.href ? styles.activeMenuItem : ""
              }`}
            >
              {link.label}
            </Menu.Item>
          ))}
        </Menu>
      </div>
    </nav>
  );
};

export default NavBar;
