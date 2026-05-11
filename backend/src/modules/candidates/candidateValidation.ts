import { HttpError } from '../../errors/HttpError';
import { CandidateInput } from './candidateTypes';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9()+\-\s]{7,20}$/;

const REQUIRED_FIELDS: Array<keyof CandidateInput> = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'address',
  'education',
  'workExperience',
];

type ValidationErrors = Record<string, string>;

const createRequiredFieldErrors = (input: CandidateInput): ValidationErrors => {
  const errors: ValidationErrors = {};

  REQUIRED_FIELDS.forEach((field) => {
    if (!input[field] || !input[field].trim()) {
      errors[field] = `${field} is required`;
    }
  });

  return errors;
};

export const normalizeCandidateInput = (input: CandidateInput): CandidateInput => ({
  firstName: input.firstName.trim(),
  lastName: input.lastName.trim(),
  email: input.email.trim().toLowerCase(),
  phone: input.phone.trim(),
  address: input.address.trim(),
  education: input.education.trim(),
  workExperience: input.workExperience.trim(),
});

export const validateCandidateInput = (input: CandidateInput): void => {
  const errors = createRequiredFieldErrors(input);

  if (input.email && !EMAIL_REGEX.test(input.email)) {
    errors.email = 'email must be a valid email address';
  }

  if (input.phone && !PHONE_REGEX.test(input.phone)) {
    errors.phone = 'phone must contain only digits, spaces, +, -, or parentheses';
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
};
