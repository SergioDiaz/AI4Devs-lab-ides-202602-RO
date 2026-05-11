import { Request } from 'express';
import path from 'path';
import { promises as fs } from 'fs';
import { HttpError } from '../../errors/HttpError';
import { CandidateInput, UploadedResume } from './candidateTypes';
import { normalizeCandidateInput, validateCandidateInput } from './candidateValidation';

const formidableModule = require('formidable');
const createFormidable = formidableModule.formidable || formidableModule.default;

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const getUploadDirectory = (): string =>
  process.env.CANDIDATE_UPLOAD_DIR
    ? path.resolve(process.env.CANDIDATE_UPLOAD_DIR)
    : path.resolve(process.cwd(), 'uploads', 'candidates');

const getFirstValue = (value: unknown): string => {
  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0] : '';
  }

  return typeof value === 'string' ? value : '';
};

const mapFieldsToCandidateInput = (fields: Record<string, unknown>): CandidateInput => ({
  firstName: getFirstValue(fields.firstName),
  lastName: getFirstValue(fields.lastName),
  email: getFirstValue(fields.email),
  phone: getFirstValue(fields.phone),
  address: getFirstValue(fields.address),
  education: getFirstValue(fields.education),
  workExperience: getFirstValue(fields.workExperience),
});

const toUploadedResume = (files: Record<string, unknown>): UploadedResume => {
  const resumeValue = files.resume;
  const resumeFile = Array.isArray(resumeValue) ? resumeValue[0] : resumeValue;

  if (!resumeFile || typeof resumeFile !== 'object') {
    throw new HttpError(400, 'Validation failed', {
      resume: 'resume file is required',
    });
  }

  const typedFile = resumeFile as {
    filepath?: string;
    originalFilename?: string;
    mimetype?: string;
    size?: number;
  };

  if (!typedFile.filepath || !typedFile.originalFilename || !typedFile.mimetype || !typedFile.size) {
    throw new HttpError(400, 'Validation failed', {
      resume: 'resume file is required',
    });
  }

  const extension = path.extname(typedFile.originalFilename).toLowerCase();
  const mimeType = typedFile.mimetype.toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new HttpError(400, 'Validation failed', {
      resume: 'resume must be a PDF or DOCX file',
    });
  }

  return {
    filepath: typedFile.filepath,
    originalFilename: typedFile.originalFilename,
    mimetype: typedFile.mimetype,
    size: typedFile.size,
  };
};

export interface ParsedCandidateForm {
  candidate: CandidateInput;
  resume: UploadedResume;
}

export const parseCandidateForm = async (req: Request): Promise<ParsedCandidateForm> => {
  const uploadDirectory = getUploadDirectory();
  await fs.mkdir(uploadDirectory, { recursive: true });

  const form = createFormidable({
    uploadDir: uploadDirectory,
    keepExtensions: true,
    maxFileSize: MAX_RESUME_SIZE_BYTES,
    multiples: false,
    filename: (_name: string, _ext: string, part: { originalFilename?: string }) => {
      const extension = path.extname(part.originalFilename || '').toLowerCase();
      const randomSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      return `candidate-resume-${randomSuffix}${extension}`;
    },
    filter: (part: { mimetype?: string; originalFilename?: string }) => {
      const extension = path.extname(part.originalFilename || '').toLowerCase();
      const mimeType = (part.mimetype || '').toLowerCase();
      return ALLOWED_EXTENSIONS.has(extension) && ALLOWED_MIME_TYPES.has(mimeType);
    },
  });

  let parsed: { fields: Record<string, unknown>; files: Record<string, unknown> };

  try {
    parsed = await new Promise<{ fields: Record<string, unknown>; files: Record<string, unknown> }>(
      (resolve, reject) => {
        form.parse(req, (err: Error | null, fields: Record<string, unknown>, files: Record<string, unknown>) => {
          if (err) {
            reject(err);
            return;
          }

          resolve({ fields, files });
        });
      },
    );
  } catch (error) {
    const typedError = error as { message?: string };
    throw new HttpError(400, 'Validation failed', {
      resume: typedError.message || 'resume could not be processed',
    });
  }

  const rawCandidate = mapFieldsToCandidateInput(parsed.fields);
  const candidate = normalizeCandidateInput(rawCandidate);
  validateCandidateInput(candidate);
  const resume = toUploadedResume(parsed.files);

  return { candidate, resume };
};

export const removeResumeFile = async (filePath: string): Promise<void> => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error('Failed to remove uploaded resume file', error);
    }
  }
};
