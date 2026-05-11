export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
}

export interface UploadedResume {
  filepath: string;
  originalFilename: string;
  mimetype: string;
  size: number;
}
