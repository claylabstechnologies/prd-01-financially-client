import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import LegalLayout from '../components/legal/LegalLayout';
import { LEGAL_INFO } from '../config/legalConfig';

const SECTIONS = [
  { id: 'acceptance', title: '1. Acceptance & Eligibility' },
  { id: 'accounts', title: '2. Accounts & Security' },
  { id: 'services', title: '3. Platform Services' },
  { id: 'pricing', title: '4. Pricing, Plans & Billing' },
  { id: 'payments', title: '5. Razorpay & Client UPI Payments' },
  { id: 'acceptable-use', title: '6. Acceptable Use' },
  { id: 'ip', title: '7. Intellectual Property & Data' },
  { id: 'availability', title: '8. Availability & Termination' },
  { id: 'liability', title: '9. Disclaimers & Liability' },
  { id: 'governing-law', title: '10. Governing Law & Contact' },
];

const TermsPage = () => {
  return (
    <LegalLayout
      title="Terms & Conditions"
      subtitle={`Rules, subscription terms, acceptable use expectations, and liability boundaries governing your use of ${LEGAL_INFO.productTitle}.`}
      icon={FileText}
      activePath="/terms-and-conditions"
      sections={SECTIONS}
    >
      <section id="acceptance" className="scroll-mt-24 space-y-3">
        <h2 className="text-xl font-extrabold text-gray-900">1. Acceptance & Eligibility</h2>
        <p>
          These Terms &amp; Conditions form a binding agreement between you (or the business entity you represent) and{' '}
          <strong>{LEGAL_INFO.legalEntityName}</strong> governing access to and use of <strong>{LEGAL_INFO.productTitle}</strong>.
          You must be at least 18 years old and legally able to enter into contracts under applicable law to purchase a plan or
          operate a workspace.
        </p>
      </section>

      <section id="accounts" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">2. Accounts & Security</h2>
        <p>
          Upon checkout confirmation, we provision an isolated agency workspace and email your login ID and a temporary password.
          You are responsible for changing the temporary password after initial sign-in, maintaining the confidentiality of your
          credentials, and supervising all activity conducted under your account.
        </p>
        <p>
          Where temporary read-only administrator credentials are used for support or auditing, they expire automatically after
          their configured duration and cannot modify or delete tenant data.
        </p>
      </section>

      <section id="services" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">3. Platform Services</h2>
        <p>{LEGAL_INFO.brandName} provides software tools for agencies, consultants, and freelancers, including:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Automated 3-tier quotation generation using your configured rate card and tech stack preferences.</li>
          <li>Auto-synced itemized GST invoices, partial/full payment tracking, and branded vector PDF exports.</li>
          <li>Shareable client portals (<code>/portal/:token</code>) supporting online approvals, revision requests, and payment screenshot submissions.</li>
          <li>Dynamic NPCI UPI QR code rendering, email reminders, and optional designer PDF templates via the Template Store.</li>
        </ul>
      </section>

      <section id="pricing" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">4. Pricing, Plans & Billing</h2>
        <p>
          Prices are displayed in Indian Rupees (INR). Current standard catalog rates (unless updated on our pricing page prior to
          checkout) are:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border border-gray-200 rounded-xl overflow-hidden text-xs">
            <thead className="bg-slate-50 text-gray-700 uppercase">
              <tr>
                <th className="py-2.5 px-4 border-b">Plan / Item</th>
                <th className="py-2.5 px-4 border-b">Billing Type</th>
                <th className="py-2.5 px-4 border-b">Price (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-2.5 px-4 font-semibold">Starter Freelancer</td>
                <td className="py-2.5 px-4">Recurring</td>
                <td className="py-2.5 px-4">₹499/month or ₹4,999/year</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold">Pro Agency</td>
                <td className="py-2.5 px-4">Recurring</td>
                <td className="py-2.5 px-4">₹999/month or ₹9,999/year</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold">Founding Lifetime</td>
                <td className="py-2.5 px-4">One-Time</td>
                <td className="py-2.5 px-4">₹14,999 (one-time access)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold">PDF Template Store Add-Ons</td>
                <td className="py-2.5 px-4">One-Time Micro-Transaction</td>
                <td className="py-2.5 px-4">₹0 (Classic) to ₹149–₹249 per theme</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500">
          Applicable taxes (if any) and final payable totals are displayed before payment confirmation. We may adjust catalog
          pricing prospectively for new purchases or future renewal periods, while active paid terms remain unaffected. Refunds
          and cancellations are governed by our{' '}
          <Link to="/refund-policy" className="text-blue-600 font-semibold hover:underline">
            Refund &amp; Cancellation Policy
          </Link>.
        </p>
      </section>

      <section id="payments" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">5. Razorpay & Client UPI Payments</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>SaaS Checkout (You to {LEGAL_INFO.brandName}):</strong> Subscription plans and Template Store unlocks are
            processed through Razorpay. Access is activated after server-side order and cryptographic signature verification (or
            confirmed Razorpay webhook delivery).
          </li>
          <li>
            <strong>Agency-to-Client Payments (Your Clients to You):</strong> UPI QR codes shown on invoices and client portals
            route funds directly to the UPI ID configured by the tenant agency. <strong>{LEGAL_INFO.brandName} does not collect,
            hold, escrow, or verify bank settlement of end-client project payments.</strong> Agencies remain solely responsible
            for confirming funds in their own bank statement before approving payment screenshot proofs.
          </li>
        </ul>
      </section>

      <section id="acceptable-use" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">6. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Issue fraudulent, deceptive, or unlawful quotations, tax invoices, or payment proofs.</li>
          <li>Use automated email reminders to transmit spam, phishing content, or unsolicited bulk mail.</li>
          <li>Attempt to bypass authentication, multi-tenant isolation, plan limits, or payment signature checks.</li>
          <li>Upload malicious code, infringing images, or unlawful content through logos, forms, or proof upload fields.</li>
          <li>Resell, scrape, reverse engineer, or copy the underlying platform source code without written permission.</li>
        </ul>
      </section>

      <section id="ip" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">7. Intellectual Property & Data Ownership</h2>
        <p>
          All rights in the {LEGAL_INFO.brandName} software, UI design, branding, quotation engine logic, and bundled/marketplace
          PDF templates remain owned by {LEGAL_INFO.legalEntityName} or its licensors. Purchasing a template unlocks a
          non-exclusive, non-transferable license to use that theme inside your {LEGAL_INFO.brandName} workspace.
        </p>
        <p>
          You retain full ownership of the client lists, agency logos, proposals, invoices, and uploaded proofs stored in your
          workspace, granting us a limited license only as needed to host, render, email, and back up that data on your behalf.
        </p>
      </section>

      <section id="availability" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">8. Availability, Suspension & Termination</h2>
        <p>
          We strive to maintain reliable uptime, though scheduled maintenance, third-party outages, or emergency security fixes
          may temporarily interrupt access. We may suspend or terminate accounts that violate these terms, engage in fraudulent
          payment activity, or remain unpaid past applicable renewal dates.
        </p>
      </section>

      <section id="liability" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">9. Disclaimers & Limitation of Liability</h2>
        <p>
          {LEGAL_INFO.productTitle} is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. Automated
          quotation estimates, GST rates, tax breakdowns, and PDF outputs are productivity aids—not legal, accounting, or tax
          advice. You must verify all figures, tax rates, and invoice compliance with a qualified professional before issuing
          binding tax documents.
        </p>
        <p>
          To the maximum extent permitted by applicable law, {LEGAL_INFO.legalEntityName}&rsquo;s total cumulative liability
          arising out of or relating to the platform will not exceed the fees actually paid by you to {LEGAL_INFO.brandName} in
          the three (3) months preceding the event giving rise to the claim (or the single fee paid for a one-time template
          add-on if the claim relates solely to that item). We are not liable for indirect, consequential, or lost-profit damages,
          or for payment disputes between you and your end clients.
        </p>
      </section>

      <section id="governing-law" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">10. Governing Law & Contact</h2>
        <p>
          These Terms are governed by the laws of India, and disputes will be subject to the exclusive jurisdiction of the
          competent courts in <strong>{LEGAL_INFO.jurisdiction}</strong>.
        </p>
        <p>
          Questions regarding these Terms can be sent to{' '}
          <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="text-blue-600 font-semibold hover:underline">
            {LEGAL_INFO.supportEmail}
          </a>{' '}
          or submitted via our <Link to="/#contact" className="text-blue-600 font-semibold hover:underline">Contact form</Link>.
        </p>
      </section>
    </LegalLayout>
  );
};

export default TermsPage;