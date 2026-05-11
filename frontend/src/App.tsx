import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CandidateListItem,
  createCandidate,
  getCandidateSuggestions,
  getCandidates,
} from './api/candidates';
import './App.css';

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
};

type FieldErrorMap = Partial<Record<keyof FormValues | 'resume', string>>;

type CandidateListMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

const INITIAL_FORM_VALUES: FormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: '',
  workExperience: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9()+\-\s]{7,20}$/;
const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.docx'];

const resolveFileExtension = (fileName: string): string => {
  const extensionIndex = fileName.lastIndexOf('.');
  return extensionIndex >= 0 ? fileName.slice(extensionIndex).toLowerCase() : '';
};

const buildValidationErrors = (values: FormValues, resume: File | null): FieldErrorMap => {
  const errors: FieldErrorMap = {};

  if (!values.firstName.trim()) errors.firstName = 'First name is required';
  if (!values.lastName.trim()) errors.lastName = 'Last name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  if (values.email && !EMAIL_REGEX.test(values.email.trim())) errors.email = 'Invalid email format';
  if (!values.phone.trim()) errors.phone = 'Phone is required';
  if (values.phone && !PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Invalid phone format';
  }
  if (!values.address.trim()) errors.address = 'Address is required';
  if (!values.education.trim()) errors.education = 'Education is required';
  if (!values.workExperience.trim()) errors.workExperience = 'Work experience is required';
  if (!resume) {
    errors.resume = 'Resume file is required';
  } else if (!ALLOWED_RESUME_EXTENSIONS.includes(resolveFileExtension(resume.name))) {
    errors.resume = 'Resume must be PDF or DOCX';
  }

  return errors;
};

const defaultEducationSuggestions = [
  'Computer Science',
  'Business Administration',
  'Industrial Engineering',
];

const defaultExperienceSuggestions = [
  'Recruiting and Talent Acquisition',
  'Software Development',
  'Project Management',
];

const DEFAULT_PAGE_SIZE = 6;
const INITIAL_LIST_META: CandidateListMeta = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

const formatDate = (isoDate: string): string => {
  const parsedDate = new Date(isoDate);

  if (Number.isNaN(parsedDate.getTime())) {
    return '-';
  }

  return parsedDate.toLocaleDateString();
};

function App() {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [formValues, setFormValues] = useState<FormValues>(INITIAL_FORM_VALUES);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [apiErrorMessage, setApiErrorMessage] = useState('');
  const [educationSuggestions, setEducationSuggestions] = useState<string[]>(defaultEducationSuggestions);
  const [experienceSuggestions, setExperienceSuggestions] = useState<string[]>(
    defaultExperienceSuggestions,
  );
  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [listMeta, setListMeta] = useState<CandidateListMeta>(INITIAL_LIST_META);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [listErrorMessage, setListErrorMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearchTerm, setActiveSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const formHasErrors = useMemo(() => Object.keys(fieldErrors).length > 0, [fieldErrors]);
  const hasCandidates = candidates.length > 0;

  const loadCandidates = useCallback(
    async (page: number, query: string) => {
      try {
        setIsLoadingCandidates(true);
        setListErrorMessage('');

        const response = await getCandidates({
          page,
          pageSize: DEFAULT_PAGE_SIZE,
          query,
        });

        setCandidates(response.data);
        setListMeta(response.meta);
      } catch (error) {
        setCandidates([]);
        setListMeta((currentMeta) => ({
          ...currentMeta,
          page,
          total: 0,
          totalPages: 0,
        }));
        setListErrorMessage(
          error instanceof Error ? error.message : 'Could not load candidates list.',
        );
      } finally {
        setIsLoadingCandidates(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadCandidates(currentPage, activeSearchTerm);
  }, [currentPage, activeSearchTerm, loadCandidates]);

  useEffect(() => {
    if (!isFormVisible) {
      return;
    }

    const query = formValues.education.trim();

    if (query.length < 2) {
      setEducationSuggestions(defaultEducationSuggestions);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        const suggestions = await getCandidateSuggestions('education', query);
        setEducationSuggestions(
          suggestions.length > 0 ? suggestions : defaultEducationSuggestions,
        );
      } catch (_error) {
        setEducationSuggestions(defaultEducationSuggestions);
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [isFormVisible, formValues.education]);

  useEffect(() => {
    if (!isFormVisible) {
      return;
    }

    const query = formValues.workExperience.trim();

    if (query.length < 2) {
      setExperienceSuggestions(defaultExperienceSuggestions);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        const suggestions = await getCandidateSuggestions('workExperience', query);
        setExperienceSuggestions(
          suggestions.length > 0 ? suggestions : defaultExperienceSuggestions,
        );
      } catch (_error) {
        setExperienceSuggestions(defaultExperienceSuggestions);
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [isFormVisible, formValues.workExperience]);

  const handleInputChange = (field: keyof FormValues) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;

      setFormValues((current) => ({
        ...current,
        [field]: value,
      }));
      setFieldErrors((current) => {
        const updated = { ...current };
        delete updated[field];
        return updated;
      });
    };

  const handleResumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;
    setResumeFile(selectedFile);
    setFieldErrors((current) => {
      const updated = { ...current };
      delete updated.resume;
      return updated;
    });
  };

  const openForm = () => {
    setIsFormVisible(true);
    setSuccessMessage('');
    setApiErrorMessage('');
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedQuery = searchTerm.trim();

    setActiveSearchTerm(normalizedQuery);

    if (currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    void loadCandidates(1, normalizedQuery);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setActiveSearchTerm('');

    if (currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    void loadCandidates(1, '');
  };

  const resetForm = () => {
    setFormValues(INITIAL_FORM_VALUES);
    setResumeFile(null);
    setFieldErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage('');
    setApiErrorMessage('');

    const validationErrors = buildValidationErrors(formValues, resumeFile);
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0 || !resumeFile) {
      return;
    }

    const requestBody = new FormData();
    requestBody.append('firstName', formValues.firstName.trim());
    requestBody.append('lastName', formValues.lastName.trim());
    requestBody.append('email', formValues.email.trim());
    requestBody.append('phone', formValues.phone.trim());
    requestBody.append('address', formValues.address.trim());
    requestBody.append('education', formValues.education.trim());
    requestBody.append('workExperience', formValues.workExperience.trim());
    requestBody.append('resume', resumeFile);

    try {
      setIsSubmitting(true);
      const response = await createCandidate(requestBody);
      setSuccessMessage(response.message);
      resetForm();

      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        await loadCandidates(1, activeSearchTerm);
      }
    } catch (error) {
      setApiErrorMessage(
        error instanceof Error
          ? error.message
          : 'The candidate could not be added due to an unexpected error.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="dashboard">
      <section className="hero-card">
        <p className="eyebrow">Talent Tracking System</p>
        <h1>Recruiter Dashboard</h1>
        <p className="hero-copy">
          Register new candidates quickly with profile details and resume upload in one flow.
        </p>
        <button className="primary-button" type="button" onClick={openForm}>
          Add Candidate
        </button>
      </section>

      {isFormVisible && (
        <section className="form-panel" aria-labelledby="candidate-form-title">
          <h2 id="candidate-form-title">New Candidate</h2>
          <p className="panel-copy">
            Complete all required fields. The resume must be uploaded as PDF or DOCX.
          </p>

          <form className="candidate-form" onSubmit={handleSubmit} noValidate>
            <div className="field-grid">
              <div className="field">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  name="firstName"
                  value={formValues.firstName}
                  onChange={handleInputChange('firstName')}
                  aria-invalid={Boolean(fieldErrors.firstName)}
                  aria-describedby={fieldErrors.firstName ? 'firstName-error' : undefined}
                  required
                />
                {fieldErrors.firstName && (
                  <p id="firstName-error" className="field-error" role="alert">
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  name="lastName"
                  value={formValues.lastName}
                  onChange={handleInputChange('lastName')}
                  aria-invalid={Boolean(fieldErrors.lastName)}
                  aria-describedby={fieldErrors.lastName ? 'lastName-error' : undefined}
                  required
                />
                {fieldErrors.lastName && (
                  <p id="lastName-error" className="field-error" role="alert">
                    {fieldErrors.lastName}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formValues.email}
                  onChange={handleInputChange('email')}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  required
                />
                {fieldErrors.email && (
                  <p id="email-error" className="field-error" role="alert">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  value={formValues.phone}
                  onChange={handleInputChange('phone')}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                  required
                />
                {fieldErrors.phone && (
                  <p id="phone-error" className="field-error" role="alert">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              <div className="field full-width">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formValues.address}
                  onChange={handleInputChange('address')}
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={fieldErrors.address ? 'address-error' : undefined}
                  rows={2}
                  required
                />
                {fieldErrors.address && (
                  <p id="address-error" className="field-error" role="alert">
                    {fieldErrors.address}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="education">Education</label>
                <input
                  id="education"
                  name="education"
                  list="education-suggestions"
                  value={formValues.education}
                  onChange={handleInputChange('education')}
                  aria-invalid={Boolean(fieldErrors.education)}
                  aria-describedby={fieldErrors.education ? 'education-error' : undefined}
                  required
                />
                <datalist id="education-suggestions">
                  {educationSuggestions.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
                {fieldErrors.education && (
                  <p id="education-error" className="field-error" role="alert">
                    {fieldErrors.education}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="workExperience">Work Experience</label>
                <input
                  id="workExperience"
                  name="workExperience"
                  list="experience-suggestions"
                  value={formValues.workExperience}
                  onChange={handleInputChange('workExperience')}
                  aria-invalid={Boolean(fieldErrors.workExperience)}
                  aria-describedby={fieldErrors.workExperience ? 'experience-error' : undefined}
                  required
                />
                <datalist id="experience-suggestions">
                  {experienceSuggestions.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
                {fieldErrors.workExperience && (
                  <p id="experience-error" className="field-error" role="alert">
                    {fieldErrors.workExperience}
                  </p>
                )}
              </div>

              <div className="field full-width">
                <label htmlFor="resume">Resume (PDF or DOCX)</label>
                <input
                  id="resume"
                  name="resume"
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeChange}
                  aria-invalid={Boolean(fieldErrors.resume)}
                  aria-describedby={fieldErrors.resume ? 'resume-error' : undefined}
                  required
                />
                {fieldErrors.resume && (
                  <p id="resume-error" className="field-error" role="alert">
                    {fieldErrors.resume}
                  </p>
                )}
              </div>
            </div>

            <div className="actions">
              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding Candidate...' : 'Save Candidate'}
              </button>
            </div>

            {successMessage && (
              <p className="status-message success" role="status">
                {successMessage}
              </p>
            )}

            {apiErrorMessage && (
              <p className="status-message error" role="alert">
                {apiErrorMessage}
              </p>
            )}

            {formHasErrors && !apiErrorMessage && !successMessage && (
              <p className="status-message error" role="alert">
                Please correct the highlighted fields before submitting.
              </p>
            )}
          </form>
        </section>
      )}

      <section className="list-panel" aria-labelledby="added-candidates-title">
        <div className="list-header">
          <div>
            <h2 id="added-candidates-title">Added Candidates</h2>
            <p className="panel-copy">
              Search and review recently registered candidates from the ATS.
            </p>
          </div>

          <form className="list-search" onSubmit={handleSearchSubmit}>
            <label htmlFor="candidate-search" className="sr-only">
              Search candidates
            </label>
            <input
              id="candidate-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, email, education..."
            />
            <button className="secondary-button" type="submit" disabled={isLoadingCandidates}>
              Search
            </button>
            <button className="ghost-button" type="button" onClick={clearSearch}>
              Clear
            </button>
          </form>
        </div>

        <div className="list-meta-row">
          <p className="list-meta">
            {listMeta.total} candidate{listMeta.total === 1 ? '' : 's'} found
          </p>
          <button
            className="ghost-button"
            type="button"
            onClick={() => void loadCandidates(currentPage, activeSearchTerm)}
            disabled={isLoadingCandidates}
          >
            Refresh
          </button>
        </div>

        {isLoadingCandidates && (
          <p className="status-message info" role="status">
            Loading candidates...
          </p>
        )}

        {!isLoadingCandidates && listErrorMessage && (
          <p className="status-message error" role="alert">
            {listErrorMessage}
          </p>
        )}

        {!isLoadingCandidates && !listErrorMessage && !hasCandidates && (
          <p className="status-message info" role="status">
            No candidates found for the current search.
          </p>
        )}

        {!isLoadingCandidates && !listErrorMessage && hasCandidates && (
          <div className="table-wrapper">
            <table className="candidate-table">
              <caption className="sr-only">List of added candidates</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Education</th>
                  <th scope="col">Work Experience</th>
                  <th scope="col">Added On</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((candidate) => (
                  <tr key={candidate.id}>
                    <td>{`${candidate.firstName} ${candidate.lastName}`}</td>
                    <td>{candidate.email}</td>
                    <td>{candidate.phone}</td>
                    <td>{candidate.education}</td>
                    <td>{candidate.workExperience}</td>
                    <td>{formatDate(candidate.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <button
            className="ghost-button"
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={isLoadingCandidates || currentPage <= 1}
          >
            Previous
          </button>
          <span className="pagination-label">
            Page {listMeta.totalPages === 0 ? 0 : currentPage} of {listMeta.totalPages}
          </span>
          <button
            className="ghost-button"
            type="button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={
              isLoadingCandidates || listMeta.totalPages === 0 || currentPage >= listMeta.totalPages
            }
          >
            Next
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
