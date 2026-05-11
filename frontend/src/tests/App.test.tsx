import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

const fetchMock = jest.fn();

Object.defineProperty(global, 'fetch', {
  writable: true,
  value: fetchMock,
});

const listPayload = {
  message: 'Candidates retrieved successfully',
  data: [
    {
      id: 1,
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane.doe@example.com',
      phone: '+1 555 555 1212',
      education: 'Computer Science',
      workExperience: '3 years in recruiting',
      createdAt: '2026-04-20T10:00:00.000Z',
    },
  ],
  meta: {
    page: 1,
    pageSize: 6,
    total: 1,
    totalPages: 1,
  },
};

const jsonResponse = (ok: boolean, payload: unknown) =>
  Promise.resolve({
    ok,
    json: async () => payload,
  });

const setupDefaultFetchMock = () => {
  fetchMock.mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method || 'GET').toUpperCase();

    if (url.includes('/api/candidates/suggestions')) {
      return jsonResponse(true, { data: ['Computer Science', 'Project Management'] });
    }

    if (url.includes('/api/candidates') && method === 'POST') {
      return jsonResponse(true, {
        message: 'Candidate added successfully',
      });
    }

    if (url.includes('/api/candidates') && method === 'GET') {
      return jsonResponse(true, listPayload);
    }

    return jsonResponse(false, { message: 'Route not found' });
  });
};

const fillRequiredFields = () => {
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Jane' },
  });
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Doe' },
  });
  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'jane.doe@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/phone/i), {
    target: { value: '+1 555 555 1212' },
  });
  fireEvent.change(screen.getByLabelText(/address/i), {
    target: { value: '100 Main Street' },
  });
  fireEvent.change(screen.getByLabelText(/education/i), {
    target: { value: 'C' },
  });
  fireEvent.change(screen.getByLabelText(/work experience/i), {
    target: { value: 'Q' },
  });
};

describe('Add candidate UI', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    setupDefaultFetchMock();
  });

  it('shows add candidate call to action', async () => {
    render(<App />);
    await screen.findByText(/jane doe/i);
    expect(screen.getByRole('button', { name: /add candidate/i })).toBeInTheDocument();
  });

  it('loads and renders added candidates list', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: /added candidates/i })).toBeInTheDocument();
    expect(await screen.findByText(/jane doe/i)).toBeInTheDocument();
    expect(await screen.findByText(/jane.doe@example.com/i)).toBeInTheDocument();
  });

  it('validates required fields before submit', async () => {
    render(<App />);
    await screen.findByText(/jane doe/i);
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
    fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

    expect(await screen.findByText(/please correct the highlighted fields/i)).toBeInTheDocument();
    const postCalls = fetchMock.mock.calls.filter(([, init]) => {
      const requestInit = init as RequestInit | undefined;
      return (requestInit?.method || 'GET').toUpperCase() === 'POST';
    });
    expect(postCalls).toHaveLength(0);
  });

  it('submits form and shows success message', async () => {
    render(<App />);
    await screen.findByText(/jane doe/i);
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
    fillRequiredFields();

    const fileInput = screen.getByLabelText(/resume/i) as HTMLInputElement;
    const file = new File(['resume-content'], 'resume.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });

    const postCalls = fetchMock.mock.calls.filter(([, init]) => {
      const requestInit = init as RequestInit | undefined;
      return (requestInit?.method || 'GET').toUpperCase() === 'POST';
    });

    expect(postCalls).toHaveLength(1);
    expect(await screen.findByText(/candidate added successfully/i)).toBeInTheDocument();
  });

  it('shows server error message when API fails', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();

      if (url.includes('/api/candidates/suggestions')) {
        return jsonResponse(true, { data: [] });
      }

      if (url.includes('/api/candidates') && method === 'POST') {
        return jsonResponse(false, { message: 'Server connection failed' });
      }

      if (url.includes('/api/candidates') && method === 'GET') {
        return jsonResponse(true, listPayload);
      }

      return jsonResponse(false, { message: 'Route not found' });
    });

    render(<App />);
    await screen.findByText(/jane doe/i);
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
    fillRequiredFields();

    const fileInput = screen.getByLabelText(/resume/i) as HTMLInputElement;
    const file = new File(['resume-content'], 'resume.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

    expect(await screen.findByText(/server connection failed/i)).toBeInTheDocument();
  });
});
