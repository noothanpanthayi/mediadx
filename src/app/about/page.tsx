import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/footer/Footer";
import styles from "../disclaimer/disclaimer.module.css";

export const metadata: Metadata = {
  title: "About MediaDX | MediaDX",
  description:
    "Learn about MediaDX, an independent non-commercial media platform created by Noothan Krishnan.",
};

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link className={styles.backLink} href="/">
          &larr; Back to MediaDX
        </Link>

        <header>
          <h1>About MediaDX</h1>
        </header>

        <p>
          MediaDX is an independent media platform created and maintained by{" "}
          <strong>Noothan Krishnan</strong>. Built from a passion for technology
          and digital media, MediaDX aims to
          provide a simple and enjoyable way to discover and access media
          content.
        </p>

        <p>
          MediaDX is operated as a <strong>non-commercial hobby project</strong>{" "}
          and is intended for <strong>personal use only</strong>.
        </p>

        <p>
          Contact:{" "}
          <strong>
            <a href="mailto:mediadx@hotmail.com">mediadx@hotmail.com</a>
          </strong>
        </p>

        <Link className={styles.bottomLink} href="/">
          &larr; Back to MediaDX
        </Link>
      </article>
      <Footer />
    </main>
  );
}
