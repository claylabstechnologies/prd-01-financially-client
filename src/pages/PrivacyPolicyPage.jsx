import { ShieldCheck } from 'lucide-react';
import LegalLayout from '../components/legal/LegalLayout';
import { LEGAL_INFO } from '../config/legalConfig';

const SECTIONS = [
  { id: 'overview', title: '1. Overview & Scope' },
  { id: 'collected', title: '2. Information We Collect' },
  { id: 'usage', title: '3. How We Use Information' },
  { id: 'payments', title: '4. Payments & Third-Party Services' },
  { id: 'portals', title: '5. Client Portals & Multi-Tenant Isolation' },
  { id: 'security', title: '6. Security & Data Retention' },
  { id: 'cookies', title: '7. Cookies & Browser Storage' },
  { id: 'rights', title: '8. Your Rights & Grievance Officer' },
  { id: 'contact', title: '9. Changes & Contact Details' },
];

const PrivacyPolicyPage = () => {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle={`How ${LEGAL_INFO.brandName} collects, uses, stores, and protects account, billing, and client portal data across our SaaS platform.`}
      icon={ShieldCheck}
      activePath="/privacy-policy"
      sections={SECTIONS}
    >
      <section id="overview" className="scroll-mt-24 space-y-3">
        <h2 className="text-xl font-extrabold text-gray-900">1. Overview & Scope</h2>
        <p>
          This Privacy Policy explains how <strong>{LEGAL_INFO.legalEntityName}</strong> (&ldquo;{LEGAL_INFO.brandName}&rdquo;,
          &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) handles personal and business information when you visit our website,
          purchase a subscription or PDF template add-on, use a tenant workspace, submit a contact inquiry, or view an
          interactive client proposal/invoice portal (<code>/portal/:token</code>).
        </p>
        <p>
          By accessing or using {LEGAL_INFO.productTitle}, you agree to the practices described in this policy.
        </p>
      </section>

      <section id="collected" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">2. Information We Collect</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Account & Workspace Data:</strong> Full name, work email address, company/agency name, authentication credentials
            (passwords are stored in hashed form), assigned plan, billing cycle, and account status.
          </li>
          <li>
            <strong>Agency & Client Billing Records:</strong> Business logo, address, phone number, GSTIN, UPI ID, rate card values,
            client names and email addresses, project briefs, quotation line items, invoices, and payment ledger entries that you
            choose to store inside your workspace.
          </li>
          <li>
            <strong>Payment Proof Uploads (Client Portal):</strong> When an agency&rsquo;s end client uploads settlement proof on a
            portal link, we store the submitted amount, payment mode, UTR/transaction reference number, optional notes, and the
            uploaded screenshot image (PNG, JPG, or WebP) so the agency can verify the payment.
          </li>
          <li>
            <strong>Subscription Payment Metadata:</strong> Order IDs, Razorpay payment IDs, transaction status, amounts, and
            timestamps. <strong>{LEGAL_INFO.brandName} does not collect or store raw debit/credit card numbers, CVVs, net banking
            passwords, or UPI PINs</strong>; sensitive payment credentials are processed directly by Razorpay.
          </li>
          <li>
            <strong>Inquiries & Technical Logs:</strong> Contact form messages, portal view counts and timestamps, administrative
            audit logs (such as subscription activations or template unlocks), and basic diagnostic information used to keep the
            service reliable and secure.
          </li>
        </ul>
      </section>

      <section id="usage" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">3. How We Use Information</h2>
        <p>We use collected information strictly to operate and support the platform, including to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Provision isolated workspaces, email initial temporary credentials, and process OTP verification resets.</li>
          <li>Generate 3-tier project quotations using our automated quotation engine and render branded PDF exports.</li>
          <li>Create and synchronize GST invoices, UPI QR codes, client approval workflows, and payment verification queues.</li>
          <li>Process subscription purchases, plan upgrades, and PDF template unlocks via Razorpay and verify webhook events.</li>
          <li>Send transactional notifications such as quotation links, revision requests, payment reminders, and receipts.</li>
          <li>Respond to support/sales inquiries, prevent unauthorized access, maintain audit logs, and meet applicable legal obligations.</li>
        </ul>
        <p className="font-semibold text-gray-800">
          We do not sell, rent, or trade your personal information or your clients&rsquo; billing records to third-party advertisers.
        </p>
      </section>

      <section id="payments" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">4. Payments & Third-Party Services</h2>
        <p>
          We share limited data only with trusted infrastructure providers needed to deliver {LEGAL_INFO.brandName}:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Razorpay Software Private Limited:</strong> Handles subscription and PDF template checkout orders, payment
            authorization, and webhook notifications in accordance with Razorpay&rsquo;s privacy policy and security standards.
          </li>
          <li>
            <strong>Email Delivery Provider (SMTP / Nodemailer):</strong> Delivers workspace credentials, OTP codes, quotations,
            invoices, reminders, and contact replies to designated recipient email addresses.
          </li>
          <li>
            <strong>Cloud Hosting & Database Infrastructure:</strong> Stores encrypted network-transmitted application data and
            backups required to run our Node.js, Python, and MongoDB services.
          </li>
          <li>
            <strong>Legal Compliance:</strong> Information may be disclosed if required by law, court order, tax authority, or valid
            government request.
          </li>
        </ul>
      </section>

      <section id="portals" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">5. Client Portals & Multi-Tenant Isolation</h2>
        <p>
          Each tenant agency&rsquo;s clients, quotations, invoices, settings, and uploaded proofs are logically segregated by
          workspace ownership and protected by role-based access controls. Public client portal URLs (<code>/portal/:token</code>)
          use cryptographically random tokens and expose only the specific proposal or invoice attached to that link (along with
          relevant agency contact details and submitted proofs). Agencies may revoke a portal link at any time.
        </p>
        <p>
          When uploading end-client details or sharing portal links, tenant agencies are responsible for obtaining any consent
          required from their own clients under applicable law.
        </p>
      </section>

      <section id="security" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">6. Security & Data Retention</h2>
        <p>
          We apply practical safeguards including JWT-based authentication, hashed passwords, HMAC-SHA256 verification for Razorpay
          checkout signatures and webhooks, tenant-scoped database queries, and file-type/size checks for screenshot uploads.
          However, no method of internet transmission or electronic storage is completely immune to risk.
        </p>
        <p>
          We retain workspace data while your account remains active or as needed to deliver services. Order metadata, invoices,
          and audit logs may be retained longer where reasonably necessary for accounting, tax compliance, fraud prevention, or
          dispute resolution.
        </p>
      </section>

      <section id="cookies" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">7. Cookies & Browser Storage</h2>
        <p>
          {LEGAL_INFO.brandName} uses essential browser storage (such as session/authentication tokens and interface theme
          preferences like dark mode) to keep you signed in and preserve display settings. We do not deploy third-party
          behavioral advertising cookies inside tenant dashboards.
        </p>
      </section>

      <section id="rights" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">8. Your Rights & Grievance Officer</h2>
        <p>
          Subject to applicable Indian data protection laws (including the Information Technology Act, 2000 and applicable rules
          under the Digital Personal Data Protection framework), you may request access to, correction of, export of, or deletion
          of your personal account data by emailing us from your registered address.
        </p>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p className="font-bold text-gray-900 uppercase tracking-wider text-[10px]">
            Grievance Redressal Contact
          </p>
          <p><strong>Grievance Officer:</strong> {LEGAL_INFO.grievanceOfficer}</p>
          <p><strong>Email:</strong> {LEGAL_INFO.supportEmail}</p>
          {LEGAL_INFO.supportPhone && (
            <p><strong>Phone:</strong> {LEGAL_INFO.supportPhone}</p>
          )}
          <p><strong>Address:</strong> {LEGAL_INFO.businessAddress}</p>
          <p className="text-gray-500 pt-1">
            We aim to acknowledge privacy grievances within 48 hours and resolve them within a reasonable statutory timeframe.
          </p>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">9. Changes & Contact Details</h2>
        <p>
          We may update this Privacy Policy periodically as features evolve. Material updates will be reflected by changing the
          &ldquo;Last Updated&rdquo; date above. For any questions regarding this policy, please contact{' '}
          <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="text-blue-600 font-semibold hover:underline">
            {LEGAL_INFO.supportEmail}
          </a>.
        </p>
      </section>
    </LegalLayout>
  );
};

export default PrivacyPolicyPage;