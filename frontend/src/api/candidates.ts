const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

interface CandidateCreatedResponse {
  message: string;
}

export interface CandidateListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  education: string;
  workExperience: string;
  createdAt: string;
}

export interface CandidateListMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface CandidateListResponse {
  data: CandidateListItem[];
  meta: CandidateListMeta;
}

interface SuggestionsResponse {
  data: string[];
}

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload = (await response.json()) as { message?: string };
    return payload.message || 'Request failed';
  } catch (_error) {
    return 'Request failed';
  }
};

export const createCandidate = async (payload: FormData): Promise<CandidateCreatedResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/candidates`, {
    method: 'POST',
    body: payload,
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  return (await response.json()) as CandidateCreatedResponse;
};

export const getCandidateSuggestions = async (
  field: 'education' | 'workExperience',
  query: string,
): Promise<string[]> => {
  const response = await fetch(
    `${API_BASE_URL}/api/candidates/suggestions?field=${field}&query=${encodeURIComponent(query)}`,
  );

  if (!response.ok) {
    throw new Error('Could not load suggestions');
  }

  const payload = (await response.json()) as SuggestionsResponse;
  return Array.isArray(payload.data) ? payload.data : [];
};

export const getCandidates = async (params: {
  page: number;
  pageSize: number;
  query: string;
}): Promise<CandidateListResponse> => {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });

  if (params.query.trim()) {
    searchParams.set('query', params.query.trim());
  }

  const response = await fetch(`${API_BASE_URL}/api/candidates?${searchParams.toString()}`);

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const payload = (await response.json()) as CandidateListResponse;

  return {
    data: Array.isArray(payload.data) ? payload.data : [],
    meta: payload.meta || {
      page: params.page,
      pageSize: params.pageSize,
      total: 0,
      totalPages: 0,
    },
  };
};
