import { RefreshCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import LegalLayout from '../components/legal/LegalLayout';
import { LEGAL_INFO } from '../config/legalConfig';

const SECTIONS = [
  { id: 'overview', title: '1. Policy Overview' },
  { id: 'delivery', title: '2. Digital Delivery & Activation' },
  { id: 'cancellations', title: '3. Subscription Cancellations' },
  { id: 'subscriptions', title: '4. Monthly & Yearly Refunds' },
  { id: 'lifetime', title: '5. Founding Lifetime Deal' },
  { id: 'templates', title: '6. PDF Template Store Add-Ons' },
  { id: 'client-upi', title: '7. Agency-to-Client UPI Payments' },
  { id: 'failed', title: '8. Failed or Duplicate Transactions' },
  { id: 'how-to-request', title: '9. How to Request a Refund' },
  { id: 'contact', title: '10. Contact Support' },
];

const RefundPolicyPage = () => {
  return (
    <LegalLayout
      title="Refund, Cancellation & Delivery Policy"
      subtitle={`Transparent rules for digital activation, subscription cancellations, refunds, and template store unlocks on ${LEGAL_INFO.productTitle}.`}
      badge="Billing & Refunds"
      icon={RefreshCcw}
      activePath="/refund-policy"
      sections={SECTIONS}
    >
      <section id="overview" className="scroll-mt-24 space-y-3">
        <h2 className="text-xl font-extrabold text-gray-900">1. Policy Overview</h2>
        <p>
          This policy applies to all software subscriptions and digital PDF template add-ons purchased directly from{' '}
          <strong>{LEGAL_INFO.legalEntityName}</strong> on <strong>{LEGAL_INFO.productTitle}</strong> via Razorpay.
        </p>
      </section>

      <section id="delivery" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">2. Digital Delivery & Activation</h2>
        <p>
          {LEGAL_INFO.brandName} is a cloud-based Software-as-a-Service (SaaS) product. <strong>No physical goods are shipped.</strong>
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>New Workspaces & Upgrades:</strong> Access is typically provisioned automatically within seconds of Razorpay
            payment confirmation, and login credentials (for new accounts) are emailed to the work email provided at checkout.
          </li>
          <li>
            <strong>Template Store Unlocks:</strong> Purchased PDF themes generally unlock inside your workspace immediately
            upon signature verification.
          </li>
          <li>
            <strong>Delayed Emails:</strong> If credentials do not arrive within 15 minutes (check spam/promotions folders first),
            email us with your Razorpay Payment ID so we can manually verify and trigger access.
          </li>
        </ul>
      </section>

      <section id="cancellations" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">3. Subscription Cancellations</h2>
        <p>
          You may cancel a recurring Monthly or Yearly subscription at any time before your next billing renewal by emailing{' '}
          <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="text-blue-600 font-semibold hover:underline">
            {LEGAL_INFO.supportEmail}
          </a>{' '}
          from your registered account email. There are no cancellation fees. Once cancelled, your workspace remains accessible
          until the end of the current paid period, after which it will not be renewed.
        </p>
      </section>

      <section id="subscriptions" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">4. Monthly & Yearly Plan Refunds</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>First-Time Purchase Cooling-Off Window:</strong> If you are a first-time subscriber and request a refund within{' '}
            <strong>7 calendar days</strong> of purchase due to a genuine technical issue or mismatch with your workflow—and
            your workspace has not been extensively used to issue client documents—we may approve a full refund.
          </li>
          <li>
            <strong>After 7 Days / Partial Periods:</strong> Except where required by law or caused by a verified platform
            outage attributable to us, fees for partially used months or years after the 7-day window are non-refundable.
          </li>
        </ul>
      </section>

      <section id="lifetime" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">5. Founding Lifetime Deal (₹14,999)</h2>
        <p>
          Because the Founding Lifetime plan grants permanent one-time access at a discounted price, refunds are available only
          if requested within <strong>7 calendar days</strong> of initial purchase without significant workspace usage, or where
          a duplicate charge or unresolved provisioning defect occurs.
        </p>
      </section>

      <section id="templates" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">6. PDF Template Store Add-Ons</h2>
        <p>
          Designer PDF templates (e.g., ₹149–₹249 one-time unlocks) are permanently tied to your workspace immediately upon
          purchase and are generally non-refundable once unlocked. Exceptions apply for accidental duplicate charges or a verified
          rendering defect in the template that our support team is unable to resolve within a reasonable time.
        </p>
      </section>

      <section id="client-upi" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">7. Agency-to-Client UPI Payments</h2>
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
          <strong>Important Notice:</strong> Payments made by an agency&rsquo;s end clients via UPI QR codes on{' '}
          <code>/portal/:token</code> go directly to that agency&rsquo;s own UPI account—not to {LEGAL_INFO.brandName}. We cannot
          issue refunds or mediate chargebacks for end-client project payments. Clients must contact the invoicing agency directly
          for any refund or dispute.
        </div>
      </section>

      <section id="failed" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">8. Failed or Duplicate Transactions</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Money Debited, Order Failed:</strong> If your bank or UPI account was debited during a failed checkout,
            Razorpay and your bank typically auto-reverse the amount within <strong>{LEGAL_INFO.refundSettlementWindow}</strong>.
          </li>
          <li>
            <strong>Duplicate Charges:</strong> Verified duplicate payments for the same plan or template are eligible for a full
            refund of the duplicate amount.
          </li>
        </ul>
      </section>

      <section id="how-to-request" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">9. How to Request a Refund & Timeline</h2>
        <p>
          To request a refund or cancellation review, email{' '}
          <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="text-blue-600 font-semibold hover:underline">
            {LEGAL_INFO.supportEmail}
          </a>{' '}
          with the subject line <code>Refund / Cancellation Request</code> and include:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Your registered workspace email address.</li>
          <li>Plan or template name purchased.</li>
          <li>Razorpay Payment ID (e.g., <code>pay_...</code>) or Order ID.</li>
          <li>Brief reason for your request.</li>
        </ul>
        <p>
          We review valid requests within <strong>{LEGAL_INFO.refundReviewWindow}</strong>. Once approved, refunds are initiated
          back to the <strong>original payment method via Razorpay</strong> and typically reflect in your account within{' '}
          <strong>{LEGAL_INFO.refundSettlementWindow}</strong>, depending on your bank or UPI provider.
        </p>
      </section>

      <section id="contact" className="scroll-mt-24 space-y-3 border-t border-gray-100 pt-7">
        <h2 className="text-xl font-extrabold text-gray-900">10. Contact Support</h2>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p><strong>Operator:</strong> {LEGAL_INFO.legalEntityName}</p>
          <p><strong>Email:</strong> {LEGAL_INFO.supportEmail}</p>
          {LEGAL_INFO.supportPhone && (
            <p><strong>Phone:</strong> {LEGAL_INFO.supportPhone}</p>
          )}
          <p><strong>Address:</strong> {LEGAL_INFO.businessAddress}</p>
          <p className="pt-1">
            Or send an inquiry through our{' '}
            <Link to="/#contact" className="text-blue-600 font-semibold hover:underline">
              Contact &amp; Sales section
            </Link>.
          </p>
        </div>
      </section>
    </LegalLayout>
  );
};

export default RefundPolicyPage;