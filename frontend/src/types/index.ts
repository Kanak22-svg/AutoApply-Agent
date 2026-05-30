export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_url: string;
  parsed_text: string;
  structured_json: ParsedResumeData | null;
  is_default: boolean;
  created_at: string;
}

export interface ParsedResumeData {
  name?: string;
  email?: string;
  phone?: string;
  summary?: string;
  skills: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  certifications?: string[];
  keywords?: string[];
  raw_text?: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  dates?: string;
  description?: string;
  bullets?: string[];
}

export interface EducationEntry {
  degree: string;
  school: string;
  dates?: string;
  gpa?: string;
}

export interface ProjectEntry {
  name: string;
  description?: string;
  technologies?: string[];
}

export interface Job {
  id: string;
  source: string;
  title: string;
  company: string;
  location: string;
  description?: string;
  apply_url: string;
  job_type?: string;
  posted_date?: string;
  skills_required?: string[];
  created_at: string;
  is_shortlisted?: boolean;
}

export interface JobMatch {
  id: string;
  user_id: string;
  job_id: string;
  resume_id: string;
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  ai_summary?: string;
  recommendation?: string;
  created_at: string;
}

export interface JobPreference {
  id?: string;
  user_id?: string;
  target_roles: string[];
  locations: string[];
  remote_preference: 'remote' | 'onsite' | 'hybrid' | 'any';
  min_salary?: number;
  experience_level: string;
  preferred_companies: string[];
  excluded_companies: string[];
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  job?: Job;
  status: ApplicationStatus;
  applied_at?: string;
  resume_version_id?: string;
  cover_letter?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus =
  | 'discovered'
  | 'shortlisted'
  | 'prepared'
  | 'applied'
  | 'interview'
  | 'rejected'
  | 'offer';

export interface TailoredResume {
  id: string;
  user_id: string;
  job_id: string;
  resume_id: string;
  tailored_content: any;
  file_url?: string;
  created_at: string;
}

export interface AutomationRun {
  id: string;
  user_id: string;
  job_id: string;
  status: string;
  error_message?: string;
  logs?: string;
  created_at: string;
}

export interface DashboardStats {
  total_jobs: number;
  shortlisted_jobs: number;
  average_match_score: number;
  applications_submitted: number;
  pending_applications: number;
  interviews_scheduled: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}
