import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Contact } from '../components/sections/Contact';

describe('Contact section form', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors on invalid input without calling API', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<Contact />);

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText(/name must be between 2 and 80 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/message must be between 10 and 2000 characters/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('submits valid data, disables button while submitting, and announces success', async () => {
    let resolveFetch;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(<Contact />);

    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^message$/i), {
      target: { value: 'Hello Jiimy, would love to discuss a backend role.' },
    });

    const submitBtn = screen.getByRole('button', { name: /send message/i });
    fireEvent.click(submitBtn);

    expect(submitBtn).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({
        method: 'POST',
      })
    );

    resolveFetch({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ ok: true }),
    });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/message sent/i);
    });
    expect(submitBtn).not.toBeDisabled();
  });

  it('announces error when API submission fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 502,
      headers: { get: () => 'application/json' },
      json: async () => ({ detail: 'Could not send message' }),
    });

    render(<Contact />);

    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^message$/i), {
      target: { value: 'Hello Jiimy, checking error handling path.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/could not send message/i);
    });
  });
});
