import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, test, expect } from 'vitest';
import PortalProofsPanel from '../PortalProofsPanel';
import API from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

vi.mock('../../../context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));

const sampleLinks = [
  {
    _id: 'link_1',
    clientName: 'Acme Studio',
    invoiceId: 'inv_1',
    portalUrl: 'http://localhost:5173/portal/tok_1',
    paymentProofs: [
      {
        _id: 'proof_pending',
        amount: 5000,
        paymentMode: 'UPI',
        utrNumber: 'UTR111222',
        status: 'pending',
        screenshot: 'data:image/png;base64,AAA',
        submittedAt: '2026-12-26T08:00:00.000Z',
      },
      {
        _id: 'proof_verified',
        amount: 3000,
        paymentMode: 'UPI',
        utrNumber: 'UTR999888',
        status: 'verified',
        screenshot: 'data:image/png;base64,BBB',
        submittedAt: '2026-12-25T08:00:00.000Z',
        verifiedAt: '2026-12-25T09:00:00.000Z',
      },
    ],
  },
];

describe('PortalProofsPanel', () => {
  test('auto-expands pending proofs, verifies proof, and notifies parent', async () => {
    const user = userEvent.setup();
    const onVerified = vi.fn();

    API.get.mockResolvedValue({ data: sampleLinks });
    API.post.mockResolvedValue({
      data: {
        message: 'Verified',
        link: {
          ...sampleLinks[0],
          paymentProofs: [
            { ...sampleLinks[0].paymentProofs[0], status: 'verified' },
            sampleLinks[0].paymentProofs[1],
          ],
        },
      },
    });

    render(
      <PortalProofsPanel
        invoices={[{ _id: 'inv_1', invoiceNumber: 'INV-2026-1001' }]}
        onVerified={onVerified}
      />
    );

    expect(await screen.findByText(/Pending Client Payment Proofs \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText('INV-2026-1001')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Verify & Credit/i }));

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith(
        '/portal/links/link_1/proofs/proof_pending/verify',
        { action: 'verify' }
      );
      expect(onVerified).toHaveBeenCalledTimes(1);
    });
  });

  test('opens inline reject modal and submits rejection reason', async () => {
    const user = userEvent.setup();
    API.get.mockResolvedValue({ data: sampleLinks });
    API.post.mockResolvedValue({
      data: { message: 'Rejected', link: sampleLinks[0] },
    });

    render(<PortalProofsPanel invoices={[]} onVerified={vi.fn()} />);

    await screen.findByText(/Pending Client Payment Proofs \(1\)/i);
    await user.click(screen.getByRole('button', { name: /^Reject$/i }));
    await user.type(
      screen.getByPlaceholderText(/UTR not found/i),
      'UTR does not match bank statement'
    );
    await user.click(screen.getByRole('button', { name: /Confirm Reject/i }));

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith(
        '/portal/links/link_1/proofs/proof_pending/verify',
        { action: 'reject', rejectionReason: 'UTR does not match bank statement' }
      );
    });
  });

  test('filters verified history tab cleanly', async () => {
    const user = userEvent.setup();
    API.get.mockResolvedValue({ data: sampleLinks });

    render(<PortalProofsPanel invoices={[]} onVerified={vi.fn()} />);

    await screen.findByText(/Pending Client Payment Proofs \(1\)/i);
    await user.click(screen.getByRole('button', { name: /Verified \(1\)/i }));

    expect(screen.getByText(/UTR999888/i)).toBeInTheDocument();
  });
});