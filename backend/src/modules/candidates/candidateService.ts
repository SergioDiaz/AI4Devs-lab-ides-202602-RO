import { Candidate, Prisma } from '@prisma/client';
import path from 'path';
import prisma from '../../lib/prisma';
import { CandidateInput, UploadedResume } from './candidateTypes';

export const createCandidate = async (
  candidate: CandidateInput,
  resume: UploadedResume,
): Promise<Candidate> =>
  prisma.candidate.create({
    data: {
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      phone: candidate.phone,
      address: candidate.address,
      education: candidate.education,
      workExperience: candidate.workExperience,
      resumeFileName: resume.originalFilename,
      resumeMimeType: resume.mimetype,
      resumeSize: resume.size,
      resumeStoragePath: path.relative(process.cwd(), resume.filepath).replace(/\\/g, '/'),
    },
  });

export interface CandidateListQueryOptions {
  page: number;
  pageSize: number;
  query: string;
}

export interface CandidateListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  education: string;
  workExperience: string;
  createdAt: Date;
}

export interface CandidateListResult {
  data: CandidateListItem[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

const buildCandidateWhereClause = (query: string): Prisma.CandidateWhereInput => {
  const safeQuery = query.trim();

  if (!safeQuery) {
    return {};
  }

  return {
    OR: [
      {
        firstName: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
      {
        lastName: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
      {
        email: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
      {
        education: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
      {
        workExperience: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
    ],
  };
};

export const listCandidates = async (
  options: CandidateListQueryOptions,
): Promise<CandidateListResult> => {
  const where = buildCandidateWhereClause(options.query);
  const skip = (options.page - 1) * options.pageSize;

  const [total, items] = await Promise.all([
    prisma.candidate.count({ where }),
    prisma.candidate.findMany({
      where,
      skip,
      take: options.pageSize,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        education: true,
        workExperience: true,
        createdAt: true,
      },
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / options.pageSize);

  return {
    data: items,
    meta: {
      page: options.page,
      pageSize: options.pageSize,
      total,
      totalPages,
    },
  };
};

export const listSuggestions = async (
  field: 'education' | 'workExperience',
  query: string,
): Promise<string[]> => {
  const safeQuery = query.trim();

  if (safeQuery.length < 2) {
    return [];
  }

  if (field === 'education') {
    const items = await prisma.candidate.findMany({
      where: {
        education: {
          contains: safeQuery,
          mode: 'insensitive',
        },
      },
      select: {
        education: true,
      },
      distinct: ['education'],
      take: 10,
      orderBy: {
        education: 'asc',
      },
    });

    return items.map((item) => item.education);
  }

  const items = await prisma.candidate.findMany({
    where: {
      workExperience: {
        contains: safeQuery,
        mode: 'insensitive',
      },
    },
    select: {
      workExperience: true,
    },
    distinct: ['workExperience'],
    take: 10,
    orderBy: {
      workExperience: 'asc',
    },
  });

  return items.map((item) => item.workExperience);
};
