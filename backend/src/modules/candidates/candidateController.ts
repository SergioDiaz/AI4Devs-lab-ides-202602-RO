import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../../errors/HttpError';
import { createCandidate, listCandidates, listSuggestions } from './candidateService';
import { parseCandidateForm, removeResumeFile } from './candidateUpload';

const isPrismaUniqueConstraintError = (error: unknown): boolean => {
  const typedError = error as { code?: string };
  return typedError?.code === 'P2002';
};

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

const getSingleQueryValue = (value: unknown): string => {
  if (Array.isArray(value)) {
    return value.length > 0 ? String(value[0]) : '';
  }

  return value ? String(value) : '';
};

const parsePositiveInteger = (
  value: unknown,
  field: string,
  defaultValue: number,
): number => {
  const rawValue = getSingleQueryValue(value).trim();

  if (!rawValue) {
    return defaultValue;
  }

  const parsedValue = Number(rawValue);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new HttpError(400, 'Validation failed', {
      [field]: `${field} must be a positive integer`,
    });
  }

  return parsedValue;
};

export const createCandidateHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { candidate, resume } = await parseCandidateForm(req);

    try {
      const createdCandidate = await createCandidate(candidate, resume);

      res.status(201).json({
        message: 'Candidate added successfully',
        data: {
          id: createdCandidate.id,
          firstName: createdCandidate.firstName,
          lastName: createdCandidate.lastName,
          email: createdCandidate.email,
          createdAt: createdCandidate.createdAt,
        },
      });
    } catch (error) {
      await removeResumeFile(resume.filepath);

      if (isPrismaUniqueConstraintError(error)) {
        next(
          new HttpError(409, 'A candidate with this email already exists', {
            email: 'duplicate',
          }),
        );
        return;
      }

      throw error;
    }
  } catch (error) {
    next(error);
  }
};

export const getCandidateSuggestionsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const field = String(req.query.field || '');
    const query = String(req.query.query || '');

    if (field !== 'education' && field !== 'workExperience') {
      throw new HttpError(400, 'Validation failed', {
        field: 'field must be either education or workExperience',
      });
    }

    const suggestions = await listSuggestions(field, query);

    res.status(200).json({
      message: 'Suggestions retrieved successfully',
      data: suggestions,
    });
  } catch (error) {
    next(error);
  }
};

export const getCandidatesListHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = parsePositiveInteger(req.query.page, 'page', DEFAULT_PAGE);
    const pageSize = parsePositiveInteger(req.query.pageSize, 'pageSize', DEFAULT_PAGE_SIZE);

    if (pageSize > MAX_PAGE_SIZE) {
      throw new HttpError(400, 'Validation failed', {
        pageSize: `pageSize must be lower than or equal to ${MAX_PAGE_SIZE}`,
      });
    }

    const query = getSingleQueryValue(req.query.query).trim();
    const candidateList = await listCandidates({
      page,
      pageSize,
      query,
    });

    res.status(200).json({
      message: 'Candidates retrieved successfully',
      data: candidateList.data,
      meta: candidateList.meta,
    });
  } catch (error) {
    next(error);
  }
};
