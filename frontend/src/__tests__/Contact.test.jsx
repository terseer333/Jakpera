import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Contact } from '../components/sections/Contact';

describe('Contact section form', () => {
  afterEach(() => {
    vi.useRealTimers();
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

  it('shows waking message after 5s on slow backend cold start and still succeeds', async () => {
    vi.useFakeTimers();

    let resolveFetch;
    vi.spyOn(globalThis, 'fetch').mockImplementation(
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
      target: { value: 'Testing Render cold start behavior on slow initial request.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      /waking up the server — this can take up to a minute on first use/i
    );

    await act(async () => {
      resolveFetch({
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => ({ ok: true }),
      });
    });

    expect(screen.getByRole('status')).toHaveTextContent(/message sent/i);
  });

  it('treats null payload on 200 response as error instead of false success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'text/html' },
      json: async () => null,
    });

    render(<Contact />);

    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^message$/i), {
      target: { value: 'Ensuring non-JSON 200 response never reports false success.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/could not send your message/i);
    });
    expect(screen.queryByText(/message sent/i)).not.toBeInTheDocument();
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
