import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/footer/Footer";
import styles from "../disclaimer/disclaimer.module.css";

export const metadata: Metadata = {
  title: "Contact Us | Media DX",
  description: "Contact Media DX for support, feedback, copyright requests, and suggestions.",
};

export default function ContactUsPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link className={styles.backLink} href="/">
          &larr; Back to Media DX
        </Link>

        <header>
          <h1>Contact Us</h1>
        </header>

        <p>
          Thank you for visiting <strong>MediaDX</strong>.
        </p>
        <p>
          We welcome feedback, suggestions, copyright inquiries, content
          correction requests, and general questions regarding our website and
          services. If you need assistance or would like to get in touch, please
          use the contact information below.
        </p>

        <section>
          <h2>General Inquiries</h2>
          <p>
            For general questions, feedback, or support related to MediaDX:
          </p>
          <address>
            <strong>Email:</strong>{" "}
            <a href="mailto:mediadx@hotmail.com">mediadx@hotmail.com</a>
          </address>
        </section>

        <section>
          <h2>Copyright &amp; Content Removal Requests</h2>
          <p>
            MediaDX respects the intellectual property rights of broadcasters,
            content owners, and trademark holders.
          </p>
          <p>
            If you are a station owner, channel operator, copyright holder, or
            authorized representative and wish to request the removal of content,
            logos, trademarks, or stream links, please include:
          </p>
          <ul>
            <li>Your full name and contact information</li>
            <li>The name of the station or channel</li>
            <li>A description of the content in question</li>
            <li>Proof of ownership or authorization</li>
            <li>The specific URL or page where the content appears</li>
          </ul>
          <p>
            We will review all legitimate requests and take appropriate action
            where necessary.
          </p>
        </section>

        <section>
          <h2>Report a Broken Stream</h2>
          <p>
            If you discover a radio station or TV channel that is no longer
            working, please let us know by providing:
          </p>
          <ul>
            <li>Station or channel name</li>
            <li>Category (Radio or TV)</li>
            <li>Brief description of the issue</li>
          </ul>
          <p>
            Your feedback helps us keep MediaDX accurate and up to date.
          </p>
        </section>

        <section>
          <h2>Suggestions &amp; New Channel Requests</h2>
          <p>
            Have a radio station or TV channel you&apos;d like to see listed on
            MediaDX?
          </p>
          <p>
            Send us the station or channel details and we will review your
            suggestion for inclusion.
          </p>
        </section>

        <section>
          <h2>Response Time</h2>
          <p>
            We strive to respond to inquiries as quickly as possible. Response
            times may vary depending on the nature of the request.
          </p>
        </section>

        <p className={styles.summary}>
          <strong>About MediaDX</strong>
          <br />
          MediaDX is an independent platform that helps users discover and access
          publicly available radio and television streams through a simple and
          organized interface.
          <br />
          <strong>Thank you for using MediaDX.</strong>
        </p>
        <Link className={styles.bottomLink} href="/">
          &larr; Back to MediaDX
        </Link>
      </article>
      <Footer />
    </main>
  );
}
