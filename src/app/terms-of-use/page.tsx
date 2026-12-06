import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/footer/Footer";
import styles from "../disclaimer/disclaimer.module.css";

export const metadata: Metadata = {
  title: "Terms of Use | MediaDX",
  description: "Terms of use for the MediaDX website.",
};

export default function TermsOfUsePage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link className={styles.backLink} href="/">
          &larr; Back to MediaDX
        </Link>

        <header>
          <h1>Terms of Use</h1>
          <p className={styles.updated}>Last Updated: November 22, 2026</p>
        </header>

        <p>
          Welcome to <strong>MediaDX</strong>. By accessing or using this website,
          you agree to comply with and be bound by these Terms of Use. If you do not
          agree with these terms, please discontinue use of the website.
        </p>

        <section>
          <h2>Acceptance of Terms</h2>
          <p>
            By accessing MediaDX, you acknowledge that you have read, understood,
            and agreed to these Terms of Use, as well as any applicable laws and
            regulations.
          </p>
        </section>

        <section>
          <h2>Description of Service</h2>
          <p>
            MediaDX provides access to publicly available radio and television
            streams through an organized directory and playback interface.
          </p>
          <p>
            MediaDX does not own, operate, control, or broadcast most of the radio
            stations, television channels, audio streams, or video streams featured
            on the website unless explicitly stated otherwise.
          </p>
        </section>

        <section>
          <h2>Permitted Use</h2>
          <p>
          MediaDX is intended for personal use only. Content made available through MediaDX may be subject to rights and restrictions imposed by third-party content owners. Commercial, public, or business use may require permission from the respective rights holders.
          </p>
          <p>You agree not to:</p>
          <ul>
            <li>Use the website for any unlawful purpose.</li>
            <li>Attempt to interfere with the operation or security of the website.</li>
            <li>Copy, scrape, reproduce, or redistribute website content without authorization.</li>
            <li>Use automated systems, bots, or scripts that place excessive load on the website.</li>
            <li>Misrepresent your affiliation with MediaDX or any featured broadcaster.</li>
          </ul>
        </section>

        <section>
          <h2>Intellectual Property</h2>
          <p>
            The MediaDX name, website design, graphics, text, and original content
            are the property of MediaDX unless otherwise indicated.
          </p>
          <p>
            All radio station names, television channel names, logos, trademarks,
            audio streams, video streams, and related content remain the property of
            their respective owners.
          </p>
          <p>
            Nothing contained on this website grants any license or right to use
            third-party intellectual property without the permission of the
            respective owner.
          </p>
        </section>

        <section>
          <h2>Third-Party Content and Streams</h2>
          <p>
            MediaDX provides access to content originating from third-party
            broadcasters and service providers.
          </p>
          <p>We do not control, monitor, endorse, or guarantee:</p>
          <ul>
            <li>The availability of any stream.</li>
            <li>The quality or accuracy of broadcasts.</li>
            <li>The content transmitted by third-party stations or channels.</li>
          </ul>
          <p>
            Users acknowledge that content available through third-party streams is
            the responsibility of the respective broadcaster.
          </p>
        </section>

        <section>
          <h2>Availability of Service</h2>
          <p>
            We may modify, suspend, restrict, or discontinue any part of the website
            at any time without prior notice.
          </p>
          <p>
            MediaDX does not guarantee uninterrupted access to any radio station,
            television channel, or streaming service.
          </p>
        </section>

        <section>
          <h2>Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, MediaDX and its owners,
            operators, affiliates, and contributors shall not be liable for any
            direct, indirect, incidental, consequential, or special damages arising
            from:
          </p>
          <ul>
            <li>Use of the website.</li>
            <li>Inability to access the website.</li>
            <li>Stream interruptions or unavailability.</li>
            <li>Errors or omissions in content.</li>
            <li>Actions of third-party content providers.</li>
          </ul>
          <p>Your use of the website is entirely at your own risk.</p>
        </section>

        <section>
          <h2>Copyright Complaints and Content Removal</h2>
          <p>
            MediaDX respects intellectual property rights.
          </p>
          <p>
            If you are a copyright owner, broadcaster, or authorized representative
            and believe that any content, logo, stream, or related material should
            be removed, please contact us with details of your request. We will
            review legitimate requests and take appropriate action where necessary.
          </p>
        </section>

        <section>
          <h2>Changes to These Terms</h2>
          <p>
            MediaDX reserves the right to update or modify these Terms of Use at any
            time. Updated versions will be posted on this page with a revised
            effective date.
          </p>
          <p>
            Continued use of the website after changes are published constitutes
            acceptance of the updated Terms.
          </p>
        </section>

        <section>
          <h2>Contact Us</h2>
          <p>
            For questions regarding these Terms of Use, please contact:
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
