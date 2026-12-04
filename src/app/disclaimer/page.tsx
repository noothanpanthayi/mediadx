import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/footer/Footer";
import styles from "./disclaimer.module.css";

export const metadata: Metadata = {
  title: "Disclaimer | Media DX",
  description:
    "Media DX disclaimer, stream availability, and content information.",
};

export default function DisclaimerPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link className={styles.backLink} href="/">
          &larr; Back to Media DX
        </Link>

        <header>
          <h1>Disclaimer</h1>
          <p className={styles.updated}>Last Updated: November 22, 2026</p>
        </header>

        <p>
          Welcome to <strong>MediaDX</strong>. By accessing and using this
          website, you agree to the terms of this Disclaimer.
        </p>

        <section>
          <p>
            MediaDX is an independent hobby project created for informational
            and entertainment purposes. MediaDX is not affiliated with,
            sponsored by, endorsed by, or officially connected with any radio
            station, television channel, broadcaster, company, organization, or
            service featured on this website unless explicitly stated otherwise.
          </p>

          <p>
            The appearance of any station, channel, logo, trademark, or service
            on MediaDX does not constitute an endorsement, recommendation, or
            approval by MediaDX. Likewise, MediaDX does not endorse, recommend,
            or promote any particular broadcaster, station, channel, product, or
            service.
          </p>
          <h2>Nature of the Service</h2>
          <p>
            MediaDX serves as an online platform that provides access to radio
            and television streams from various sources through a convenient and
            organized interface. The website categorizes stations and channels
            by genre, language, region, or content type to help users discover
            and access available streams.
          </p>
          <p>
            MediaDX does not claim ownership of radio stations, television
            channels, audio streams, video streams, trademarks, logos, or other
            content unless expressly stated.
          </p>
        </section>

        <section>
          <h2>Third-Party Content</h2>
          <p>
            All radio stations, television channels, audio broadcasts, video
            broadcasts, logos, trademarks, brand names, and related content
            featured on this website remain the property of their respective
            owners.
          </p>
          <p>
            MediaDX acts solely as an aggregator and player interface for
            publicly available streams and does not produce, control, edit,
            modify, or endorse the content broadcast by third-party stations or
            channels.
          </p>
          <p>
            The respective content owners are solely responsible for the content
            transmitted through their streams.
          </p>
        </section>

        <section>
          <h2>Copyright and Intellectual Property</h2>
          <p>
            All trademarks, logos, station names, channel names, and copyrighted
            content displayed on this website belong to their respective owners.
          </p>
          <p>
            The inclusion of any station or channel on this website is intended
            to help users access publicly available broadcasts. No infringement
            of copyright, trademark, or other intellectual property rights is
            intended.
          </p>
          <p>
            If you are the owner or authorized representative of any content and
            believe that your intellectual property rights have been infringed,
            please contact us with supporting information. Upon verification, we
            will promptly review and, where appropriate, remove or modify the
            relevant content.
          </p>
        </section>

        <section>
          <h2>Stream Availability</h2>
          <p>
            MediaDX does not guarantee the availability, quality, accuracy,
            reliability, or uninterrupted operation of any radio or television
            stream.
          </p>
          <p>Streams may become unavailable due to:</p>
          <ul>
            <li>Technical issues</li>
            <li>Network interruptions</li>
            <li>Maintenance activities</li>
            <li>Changes made by the original broadcaster</li>
            <li>Removal of stream sources by third parties</li>
          </ul>
          <p>
            We shall not be held responsible for any interruption,
            discontinuation, or modification of third-party streams.
          </p>
        </section>

        <section>
          <h2>External Sources</h2>
          <p>
            Some streams, media files, logos, or information displayed on this
            website may originate from third-party sources. MediaDX does not
            control these external resources and cannot guarantee their
            accuracy, legality, or continued availability.
          </p>
        </section>

        <section>
          <h2>Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by applicable law, MediaDX and its
            owners, operators, affiliates, and contributors shall not be liable
            for any direct, indirect, incidental, consequential, or special
            damages arising from:
          </p>
          <ul>
            <li>Use of this website</li>
            <li>Inability to access the website</li>
            <li>Interruption or unavailability of streams</li>
            <li>Errors or omissions in content</li>
            <li>Reliance on information presented on the website</li>
            <li>Actions of third-party broadcasters or service providers</li>
          </ul>
          <p>Users access and use this website entirely at their own risk.</p>
        </section>

        <section>
          <h2>Content Removal Requests</h2>
          <p>
            MediaDX respects the intellectual property rights of content owners.
          </p>
          <p>
            If you are a copyright owner, broadcaster, station operator, channel
            owner, or authorized representative and wish to request the removal
            of content, logos, or stream links, please contact us with:
          </p>
          <ul>
            <li>Your name and contact information</li>
            <li>Proof of ownership or authorization</li>
            <li>Identification of the content in question</li>
            <li>Details of your request</li>
          </ul>
          <p>
            We will review all legitimate requests and respond within a
            reasonable timeframe.
          </p>
        </section>

        <section>
          <h2>Changes to This Disclaimer</h2>
          <p>
            MediaDX reserves the right to modify or update this Disclaimer at
            any time without prior notice. Continued use of the website after
            changes are published constitutes acceptance of the revised
            Disclaimer.
          </p>
        </section>

        <section>
          <h2>Contact Us</h2>
          <p>
            For copyright inquiries, content removal requests, or questions
            regarding this Disclaimer, please contact:
          </p>
          <address>
            <strong>MediaDX</strong>
            <br />
            Email: <a href="mailto:mediadx@hotmail.com">mediadx@hotmail.com</a>
          </address>
        </section>

        <p className={styles.summary}>
          MediaDX is an independent platform that provides access to publicly
          available radio and television streams. All station names, channel
          names, logos, trademarks, audio streams, and video streams are the
          property of their respective owners.
        </p>
        <Link className={styles.bottomLink} href="/">
          &larr; Back to MediaDX
        </Link>
      </article>
      <Footer />
    </main>
  );
}
