import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/footer/Footer";
import styles from "../disclaimer/disclaimer.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Media DX",
  description: "Privacy information for Media DX.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link className={styles.backLink} href="/">
          &larr; Back to Media DX
        </Link>

        <header>
          <h1>Privacy Policy</h1>
          <p className={styles.updated}>Last Updated: November 22, 2026</p>
        </header>

        <p>MediaDX respects your privacy.</p>

        <section>
          <h2>Information We Collect</h2>
          <p>
            MediaDX does not require user registration and does not intentionally
            collect personal information such as names, email addresses, phone
            numbers, or account details.
          </p>
          <p>
            Like most websites, our hosting providers and infrastructure services
            may automatically collect limited technical information such as IP
            addresses, browser type, device information, and access logs for
            security, operational, and performance purposes.
          </p>
        </section>

        <section>
          <h2>Cookies</h2>
          <p>
            MediaDX does not use cookies for user profiling or advertising purposes.
            However, third-party services integrated into the website may use
            cookies or similar technologies as required for their operation.
          </p>
        </section>

        <section>
          <h2>Third-Party Services</h2>
          <p>
            Radio streams, television streams, and other content available through
            MediaDX may originate from third-party providers. These providers may
            have their own privacy practices and policies. Users should review the
            policies of those providers where applicable.
          </p>
        </section>

        <section>
          <h2>Data Security</h2>
          <p>
            We take reasonable measures to maintain the security and reliability of
            our website. However, no method of transmission over the Internet can be
            guaranteed to be completely secure.
          </p>
        </section>

        <section>
          <h2>Changes to This Policy</h2>
          <p>
            This Privacy Policy may be updated from time to time. Any changes will be
            posted on this page.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            For questions regarding this Privacy Policy, please contact:
          </p>
          <address>
            <strong>MediaDX</strong>
            <br />
            Email: <a href="mailto:mediadx@hotmail.com">mediadx@hotmail.com</a>
          </address>
        </section>
        <Link className={styles.bottomLink} href="/">
          &larr; Back to MediaDX
        </Link>
      </article>
      <Footer />
    </main>
  );
}
