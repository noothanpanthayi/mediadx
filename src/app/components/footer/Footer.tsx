"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./footer.module.css";
const { footer, footerLinks, footerLink, burgerMenu, bottomMenu, menuItem } = styles;

const Footer = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {menuOpen && (
        <div className={bottomMenu}>
          <div className={menuItem} onClick={() => (window.location.href = "/")}>
            Listen to Radio
          </div>
          <div className={menuItem}  onClick={() => (window.location.href = "/tv")}>Watch TV</div>
        </div>
      )}

      <div className={footer}>
        <div>&copy; {new Date().getFullYear()} MediaDX. All rights reserved.</div>
        <nav className={footerLinks} aria-label="Footer">
          <Link className={footerLink} href="/disclaimer">Disclaimer</Link>
          <Link className={footerLink} href="/privacy-policy">Privacy Policy</Link>
          <Link className={footerLink} href="/terms-of-use">Terms of Use</Link>
          <Link className={footerLink} href="/contact-us">Contact Us</Link>
          <Link className={footerLink} href="/about">About</Link>
        </nav>
        {/* <div onClick={() => setMenuOpen(!menuOpen)} className={burgerMenu}>
          &#x2630;
        </div> */}
      </div>
    </>
  );
};

export default Footer;
