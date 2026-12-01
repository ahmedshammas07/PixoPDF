
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { SITE } from '../config';
import { siteFaq } from '../data/faq';
import meta from '../data/pagesMeta.json';

function Page({ path, title, children }: { path: string; title: string; children: ReactNode }) {
  const m = meta.find((x) => x.path === path)!;
  return (
    <div className="container-page py-8 sm:py-12">
      <Seo title={m.title} description={m.description} path={path} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: title }]} />
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <div className="prose-page mt-6 max-w-3xl">{children}</div>
    </div>
  );
}

export function About() {
  return (
    <Page path="about" title="About PixoPDF">
      <p>PixoPDF is a set of free PDF and image tools that work inside your web browser. Our idea is simple: {SITE.tagline.toLowerCase()} Open a tool, add a file, download the result.</p>

      <h2>Founder</h2>
      <p>PixoPDF was founded by Ahmed Shammas, with the goal of making PDF and image tools simple, free and accessible to everyone.</p>

      <h2>How it works</h2>
      <p>Most online PDF sites send your documents to a server. PixoPDF does not. The code that merges, splits, converts and compresses runs on your own device, inside the page you have open. That means your documents are not uploaded to us.</p>

      <h2>What we promise, and what we do not</h2>
      <ul>
        <li>Tools that appear as available really work. Tools that are not ready say <em>Coming soon</em>.</li>
        <li>Lossless operations (merge, split, rotate, reorder) copy your pages exactly. Lossy operations (JPG conversion, strong compression) are labelled, because they remove detail for good.</li>
        <li>We cannot recover forgotten passwords and we do not try to.</li>
        <li>Very large files may be too big for your browser. We show a clear message instead of failing silently.</li>
      </ul>
      <p>Browse <Link to="/tools">all tools</Link> or read the <Link to="/faq">FAQ</Link>.</p>
    </Page>
  );
}

export function Contact() {
  return (
    <Page path="contact" title="Contact">
      <p>Found a bug, have a question, or want a new tool? Send us an email and we will read it.</p>
      <p><a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></p>
      <p>Please do not attach private documents. If a file causes a problem, describe what you did, which browser you use and what message you saw. That is usually enough for us to find the cause.</p>
    </Page>
  );
}

export function FaqPage() {
  return (
    <Page path="faq" title="Frequently asked questions">
      <div className="not-prose divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {siteFaq.map((f) => (
          <details key={f.q} className="p-4">
            <summary className="cursor-pointer font-semibold text-navy">{f.q}</summary>
            <p className="mt-2 leading-7">{f.a}</p>
          </details>
        ))}
      </div>
    </Page>
  );
}

export function Privacy() {
  return (
    <Page path="privacy" title="Privacy Policy">
      <p><em>Last updated: November 2026.</em></p>
      <h2>Your files</h2>
      <p>Files you add to PixoPDF are processed in your browser, on your device. They are not uploaded to PixoPDF or to any other server by our code, and we cannot see them. When you close or reload the page, the files and results held in memory are discarded.</p>
      <h2>Information we collect</h2>
      <p>PixoPDF has no accounts and does not ask for your name, email address or payment details. We do not include analytics, advertising or tracking scripts, and we do not set cookies. If you email us, we receive your email address and message and use them only to reply.</p>
      <h2>Hosting</h2>
      <p>The website is delivered by a static hosting provider. Like almost every web host, it may record technical information about visits, such as IP address, the page requested and the time, in its own server logs. We do not control those logs; see your host's privacy policy for details. Fonts and scripts are served from the same site.</p>
      <h2>Children</h2>
      <p>PixoPDF is a general-purpose tool and is not directed at young children.</p>
      <h2>Changes</h2>
      <p>If this policy changes, we will update this page and the date above.</p>
      <h2>Contact</h2>
      <p>Questions? <Link to="/contact">Contact us</Link>.</p>
    </Page>
  );
}

export function Terms() {
  return (
    <Page path="terms" title="Terms of Service">
      <p><em>Last updated: November 2026.</em></p>
      <h2>Using PixoPDF</h2>
      <p>PixoPDF is free to use. By using the website you agree to these terms. If you do not agree, please do not use it.</p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Only process files that you own or have permission to use.</li>
        <li>Only remove a password from a document when you are allowed to and you know the password.</li>
        <li>Do not use the website to break the law or to harm others.</li>
      </ul>
      <h2>Your files and backups</h2>
      <p>Tools run on your device, and results depend on your browser and its available memory. Lossy operations permanently remove detail from the copy they create. Always keep your original files.</p>
      <h2>No warranty</h2>
      <p>PixoPDF is provided “as is” and “as available”, without warranties of any kind. We do not guarantee that results are error-free or that the service is always available.</p>
      <h2>Limitation of liability</h2>
      <p>To the extent allowed by law, PixoPDF and its owners are not liable for any loss or damage resulting from use of the website, including lost or damaged files.</p>
      <h2>Changes</h2>
      <p>We may change the website or these terms. Continued use after a change means you accept the new terms.</p>
      <h2>Contact</h2>
      <p>Questions about these terms? <Link to="/contact">Contact us</Link>.</p>
    </Page>
  );
}

export function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <Seo title="Page not found | PixoPDF" description="This page does not exist." path="" noindex />
      <h1 className="text-4xl">Page not found</h1>
      <p className="mt-3 text-slate-600">We could not find that page. It may have moved.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/tools" className="btn-secondary">Browse tools</Link>
      </div>
    </div>
  );
}
