import path from 'path';
import { promises as fs } from 'fs';
import request from 'supertest';
import { app } from '../app';
import prisma from '../lib/prisma';

jest.mock('../lib/prisma', () => ({
  __esModule: true,
  default: {
    candidate: {
      create: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

const prismaMock = prisma as unknown as {
  candidate: {
    create: jest.Mock;
    count: jest.Mock;
    findMany: jest.Mock;
  };
};

const fixturesPath = path.resolve(__dirname, 'fixtures');
const resumePdfPath = path.resolve(fixturesPath, 'resume.pdf');
const resumeTxtPath = path.resolve(fixturesPath, 'resume.txt');
const uploadsPath = path.resolve(__dirname, 'tmp-uploads');

describe('Candidate API', () => {
  beforeAll(async () => {
    process.env.CANDIDATE_UPLOAD_DIR = uploadsPath;
    await fs.mkdir(fixturesPath, { recursive: true });
    await fs.writeFile(resumePdfPath, 'fake-pdf-content');
    await fs.writeFile(resumeTxtPath, 'not-valid-resume');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await fs.rm(uploadsPath, { recursive: true, force: true });
    await fs.rm(fixturesPath, { recursive: true, force: true });
    delete process.env.CANDIDATE_UPLOAD_DIR;
  });

  it('returns service health message', async () => {
    const response = await request(app).get('/');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      message: 'LTI ATS backend is running',
    });
  });

  it('creates a candidate successfully', async () => {
    prismaMock.candidate.create.mockResolvedValue({
      id: 1,
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane.doe@example.com',
      phone: '+1 555 222 1111',
      address: '100 Main Street',
      education: 'Computer Science',
      workExperience: '3 years in recruiting',
      resumeFileName: 'resume.pdf',
      resumeMimeType: 'application/pdf',
      resumeSize: 1024,
      resumeStoragePath: 'uploads/candidates/resume.pdf',
      createdAt: new Date('2026-04-20T10:00:00.000Z'),
      updatedAt: new Date('2026-04-20T10:00:00.000Z'),
    });

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', 'jane.doe@example.com')
      .field('phone', '+1 555 222 1111')
      .field('address', '100 Main Street')
      .field('education', 'Computer Science')
      .field('workExperience', '3 years in recruiting')
      .attach('resume', resumePdfPath);

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Candidate added successfully');
    expect(response.body.data.email).toBe('jane.doe@example.com');
    expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
  });

  it('returns added candidates list with metadata', async () => {
    prismaMock.candidate.count.mockResolvedValue(2);
    prismaMock.candidate.findMany.mockResolvedValue([
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.doe@example.com',
        phone: '+1 555 222 1111',
        education: 'Computer Science',
        workExperience: '3 years in recruiting',
        createdAt: new Date('2026-04-21T08:00:00.000Z'),
      },
      {
        id: 1,
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        phone: '+1 555 222 1112',
        education: 'Business Administration',
        workExperience: '5 years in HR',
        createdAt: new Date('2026-04-20T08:00:00.000Z'),
      },
    ]);

    const response = await request(app).get('/api/candidates').query({
      page: 1,
      pageSize: 10,
      query: 'j',
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Candidates retrieved successfully');
    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toEqual({
      page: 1,
      pageSize: 10,
      total: 2,
      totalPages: 1,
    });
    expect(prismaMock.candidate.count).toHaveBeenCalledTimes(1);
    expect(prismaMock.candidate.findMany).toHaveBeenCalledTimes(1);
  });

  it('returns validation error when page is invalid in list query', async () => {
    const response = await request(app).get('/api/candidates').query({
      page: 0,
      pageSize: 10,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.details.page).toBe('page must be a positive integer');
    expect(prismaMock.candidate.count).not.toHaveBeenCalled();
    expect(prismaMock.candidate.findMany).not.toHaveBeenCalled();
  });

  it('returns validation error for invalid email', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', 'invalid-email')
      .field('phone', '+1 555 222 1111')
      .field('address', '100 Main Street')
      .field('education', 'Computer Science')
      .field('workExperience', '3 years in recruiting')
      .attach('resume', resumePdfPath);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.details.email).toBe('email must be a valid email address');
    expect(prismaMock.candidate.create).not.toHaveBeenCalled();
  });

  it('rejects non-PDF/DOCX resume files', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', 'jane.doe@example.com')
      .field('phone', '+1 555 222 1111')
      .field('address', '100 Main Street')
      .field('education', 'Computer Science')
      .field('workExperience', '3 years in recruiting')
      .attach('resume', resumeTxtPath);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.details.resume).toBe('resume file is required');
    expect(prismaMock.candidate.create).not.toHaveBeenCalled();
  });

  it('returns conflict when candidate email already exists', async () => {
    prismaMock.candidate.create.mockRejectedValue({
      code: 'P2002',
    });

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', 'jane.doe@example.com')
      .field('phone', '+1 555 222 1111')
      .field('address', '100 Main Street')
      .field('education', 'Computer Science')
      .field('workExperience', '3 years in recruiting')
      .attach('resume', resumePdfPath);

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe('A candidate with this email already exists');
  });

  it('returns suggestions for education and work experience', async () => {
    prismaMock.candidate.findMany
      .mockResolvedValueOnce([{ education: 'Computer Science' }, { education: 'Data Science' }])
      .mockResolvedValueOnce([
        { workExperience: '5 years in engineering' },
        { workExperience: '3 years in recruiting' },
      ]);

    const educationResponse = await request(app)
      .get('/api/candidates/suggestions')
      .query({ field: 'education', query: 'sc' });
    const experienceResponse = await request(app)
      .get('/api/candidates/suggestions')
      .query({ field: 'workExperience', query: 'year' });

    expect(educationResponse.statusCode).toBe(200);
    expect(educationResponse.body.data).toEqual(['Computer Science', 'Data Science']);
    expect(experienceResponse.statusCode).toBe(200);
    expect(experienceResponse.body.data).toEqual([
      '5 years in engineering',
      '3 years in recruiting',
    ]);
  });
});
