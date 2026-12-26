import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, test, expect, afterEach } from 'vitest';
import CheckoutModal from '../CheckoutModal';
import API from '../../../services/api';
import { loadRazorpayScript } from '../../../utils/razorpay';

vi.mock('../../../services/api', () => ({
  default: { post: vi.fn() },
}));

vi.mock('../../../utils/razorpay', () => ({
  loadRazorpayScript: vi.fn(),
}));

const recurringPlan = {
  _id: 'plan_pro',
  name: 'Pro Agency',
  billingType: 'recurring',
  monthlyPrice: 999,
  yearlyPrice: 9999,
};

const lifetimePlan = {
  _id: 'plan_life',
  name: 'Founding Lifetime',
  billingType: 'one_time',
  oneTimePrice: 14999,
};

const freePlan = {
  _id: 'plan_free',
  name: 'Starter Free',
  billingType: 'recurring',
  monthlyPrice: 0,
  yearlyPrice: 999,
};

describe('CheckoutModal', () => {
  afterEach(() => {
    delete window.Razorpay;
    API.post.mockReset();
    loadRazorpayScript.mockReset();
  });

  test('locks Founding Lifetime plan to one-time billing without monthly/yearly toggle', () => {
    render(
      <MemoryRouter>
        <CheckoutModal plan={lifetimePlan} billingCycle="monthly" onClose={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText(/One-Time \(Lifetime\)/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Monthly/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pay ₹14,999 Securely/i })).toBeInTheDocument();
  });

  test('completes sandbox checkout and shows temporary credentials card', async () => {
    const user = userEvent.setup();
    API.post
      .mockResolvedValueOnce({
        data: { gatewayOrderId: 'order_sandbox_1', amount: 999, mode: 'sandbox' },
      })
      .mockResolvedValueOnce({
        data: {
          planName: 'Pro Agency',
          email: 'new@agency.com',
          isNewAccount: true,
          emailSent: false,
          sandboxTempPassword: 'Temp@12345',
        },
      });

    render(
      <MemoryRouter>
        <CheckoutModal plan={recurringPlan} billingCycle="monthly" onClose={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(/Karthik Sundaram/i), 'Ravi');
    await user.type(screen.getByPlaceholderText(/you@agency.com/i), 'new@agency.com');
    await user.click(screen.getByRole('button', { name: /Pay ₹999 Securely/i }));

    await waitFor(() => {
      expect(screen.getByText('Temp@12345')).toBeInTheDocument();
    });
    expect(API.post).toHaveBeenCalledWith(
      '/subscriptions/verify-payment',
      expect.objectContaining({ gatewayOrderId: 'order_sandbox_1' })
    );
  });

  test('opens Razorpay Checkout and forwards HMAC signature on success', async () => {
    const user = userEvent.setup();
    loadRazorpayScript.mockResolvedValue(true);

    window.Razorpay = vi.fn(function (options) {
      this.on = vi.fn();
      this.open = vi.fn(() => {
        options.handler({
          razorpay_order_id: 'order_rzp_1',
          razorpay_payment_id: 'pay_rzp_1',
          razorpay_signature: 'sig_rzp_1',
        });
      });
    });

    API.post
      .mockResolvedValueOnce({
        data: {
          gatewayOrderId: 'order_rzp_1',
          amount: 999,
          amountPaise: 99900,
          currency: 'INR',
          keyId: 'rzp_test_123',
          mode: 'razorpay',
          planName: 'Pro Agency',
        },
      })
      .mockResolvedValueOnce({
        data: {
          planName: 'Pro Agency',
          email: 'rzp@agency.com',
          isNewAccount: true,
          emailSent: true,
        },
      });

    render(
      <MemoryRouter>
        <CheckoutModal plan={recurringPlan} billingCycle="monthly" onClose={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(/Karthik Sundaram/i), 'Meena');
    await user.type(screen.getByPlaceholderText(/you@agency.com/i), 'rzp@agency.com');
    await user.click(screen.getByRole('button', { name: /Pay ₹999 Securely/i }));

    await waitFor(() => {
      expect(screen.getByText(/Your Workspace Is Provisioned/i)).toBeInTheDocument();
    });
    expect(API.post).toHaveBeenCalledWith('/subscriptions/verify-payment', {
      gatewayOrderId: 'order_rzp_1',
      gatewayPaymentId: 'pay_rzp_1',
      razorpaySignature: 'sig_rzp_1',
    });
  });

  test('shows Razorpay payment.failed reason and keeps it when popup is dismissed', async () => {
    const user = userEvent.setup();
    loadRazorpayScript.mockResolvedValue(true);

    let capturedOptions;
    const handlers = {};

    window.Razorpay = vi.fn(function (options) {
      capturedOptions = options;
      this.on = vi.fn((event, cb) => {
        handlers[event] = cb;
      });
      this.open = vi.fn();
    });

    API.post.mockResolvedValueOnce({
      data: {
        gatewayOrderId: 'order_rzp_fail',
        amount: 999,
        amountPaise: 99900,
        currency: 'INR',
        keyId: 'rzp_test_123',
        mode: 'razorpay',
        planName: 'Pro Agency',
      },
    });

    render(
      <MemoryRouter>
        <CheckoutModal plan={recurringPlan} billingCycle="monthly" onClose={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(/Karthik Sundaram/i), 'Arjun');
    await user.type(screen.getByPlaceholderText(/you@agency.com/i), 'fail@agency.com');
    await user.click(screen.getByRole('button', { name: /Pay ₹999 Securely/i }));

    await screen.findByRole('button', { name: /Complete Payment in Popup/i });

    act(() => {
      handlers['payment.failed']({
        error: { description: 'Insufficient funds in card' },
      });
      capturedOptions.modal.ondismiss();
    });

    expect(screen.getByText('Insufficient funds in card')).toBeInTheDocument();
    expect(
      screen.queryByText(/Checkout closed before payment completed/i)
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pay ₹999 Securely/i })).toBeEnabled();
    expect(API.post).toHaveBeenCalledTimes(1);
  });

  test('shows retry message and re-enables Pay button when Razorpay modal is dismissed', async () => {
    const user = userEvent.setup();
    loadRazorpayScript.mockResolvedValue(true);

    let capturedOptions;

    window.Razorpay = vi.fn(function (options) {
      capturedOptions = options;
      this.on = vi.fn();
      this.open = vi.fn();
    });

    API.post.mockResolvedValueOnce({
      data: {
        gatewayOrderId: 'order_rzp_dismiss',
        amount: 999,
        amountPaise: 99900,
        currency: 'INR',
        keyId: 'rzp_test_123',
        mode: 'razorpay',
        planName: 'Pro Agency',
      },
    });

    render(
      <MemoryRouter>
        <CheckoutModal plan={recurringPlan} billingCycle="monthly" onClose={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(/Karthik Sundaram/i), 'Divya');
    await user.type(screen.getByPlaceholderText(/you@agency.com/i), 'dismiss@agency.com');
    await user.click(screen.getByRole('button', { name: /Pay ₹999 Securely/i }));

    await screen.findByRole('button', { name: /Complete Payment in Popup/i });

    act(() => {
      capturedOptions.modal.ondismiss();
    });

    expect(
      screen.getByText(/Checkout closed before payment completed\. You can retry anytime\./i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pay ₹999 Securely/i })).toBeEnabled();
    expect(API.post).toHaveBeenCalledTimes(1);
  });

  test('activates free (₹0) plan directly without loading Razorpay SDK', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    window.Razorpay = vi.fn(function () {});

    API.post
      .mockResolvedValueOnce({
        data: { gatewayOrderId: 'order_free_1', amount: 0, mode: 'free' },
      })
      .mockResolvedValueOnce({
        data: {
          planName: 'Starter Free',
          email: 'free@agency.com',
          isNewAccount: true,
          emailSent: true,
          sandboxTempPassword: null,
        },
      });

    render(
      <MemoryRouter>
        <CheckoutModal
          plan={freePlan}
          billingCycle="monthly"
          onClose={vi.fn()}
          onSuccess={onSuccess}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/No payment card required\. Instant workspace setup\./i)
    ).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/Karthik Sundaram/i), 'Ananya');
    await user.type(screen.getByPlaceholderText(/you@agency.com/i), 'free@agency.com');
    await user.click(screen.getByRole('button', { name: /Activate Free Workspace/i }));

    await waitFor(() => {
      expect(screen.getByText(/Your Workspace Is Provisioned/i)).toBeInTheDocument();
    });

    expect(loadRazorpayScript).not.toHaveBeenCalled();
    expect(window.Razorpay).not.toHaveBeenCalled();
    expect(API.post).toHaveBeenCalledTimes(2);
    expect(API.post).toHaveBeenNthCalledWith(1, '/subscriptions/create-order', {
      planId: 'plan_free',
      billingCycle: 'monthly',
      customerName: 'Ananya',
      customerEmail: 'free@agency.com',
      companyName: '',
    });
    expect(API.post).toHaveBeenNthCalledWith(2, '/subscriptions/verify-payment', {
      gatewayOrderId: 'order_free_1',
      gatewayPaymentId: expect.stringMatching(/^pay_free_/),
    });
    expect(onSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'free',
        email: 'free@agency.com',
        planName: 'Starter Free',
      })
    );
    expect(screen.queryByText(/Sandbox Test Credentials/i)).not.toBeInTheDocument();
  });
});