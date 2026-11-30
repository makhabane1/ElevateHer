export type UserRole = "learner" | "mentor" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  country: string | null;
  location: string | null;
  headline: string | null;
  bio: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface LearnerPreferences {
  id: string;
  user_id: string;
  education_status: string | null;
  interests: string[];
  skills: string[];
  experience_level: string | null;
  learning_style: string | null;
  career_goals: string | null;
  weekly_hours: number | null;
  pathway_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  estimated_hours: number | null;
  cover_image_url: string | null;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  position: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  content: string;
  video_url: string | null;
  resource_url: string | null;
  resource_name: string | null;
  position: number;
  estimated_minutes: number | null;
  challenge: string | null;
  quiz: { question: string; options: string[]; answer: number }[] | null;
}

export interface Enrolment {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
  course?: Course;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  course_id: string;
  completed_at: string;
}

export interface CareerPathway {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  responsibilities: string[];
  required_skills: string[];
  roadmap: { phase: string; focus: string; items: string[] }[];
  suggested_projects: string[];
  tools: string[];
  progression: string[];
  job_roles: string[];
  qualifications: string;
  industry_insights: string;
  salary_info: string;
  category: string;
}

export interface MentorProfile {
  id: string;
  user_id: string;
  headline: string;
  expertise: string[];
  background: string;
  years_experience: number | null;
  company: string | null;
  availability: string;
  is_approved: boolean;
  is_accepting_mentees: boolean;
  created_at: string;
}

export interface MentorshipRequest {
  id: string;
  learner_id: string;
  mentor_id: string;
  message: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface MentorshipSession {
  id: string;
  request_id: string;
  learner_id: string;
  mentor_id: string;
  title: string;
  scheduled_at: string;
  meeting_url: string | null;
  notes: string | null;
  notes_visibility: "shared" | "private";
  status: "scheduled" | "completed" | "cancelled";
  created_at: string;
}

export interface CommunityGroup {
  id: string;
  slug: string;
  name: string;
  description: string;
  is_announcement_group: boolean;
  created_at: string;
}

export interface CommunityPost {
  id: string;
  group_id: string | null;
  author_id: string;
  title: string | null;
  content: string;
  category: string | null;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
  author?: { full_name: string | null; avatar_url: string | null; role: string };
}

export interface CommunityComment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id: string | null;
  created_at: string;
  author?: { full_name: string | null };
}

export interface PostReaction {
  id: string;
  post_id: string;
  user_id: string;
  kind: string;
  created_at: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organisation: string;
  description: string;
  requirements: string | null;
  opportunity_type: string;
  location: string | null;
  country: string | null;
  work_mode: "remote" | "hybrid" | "on-site" | "unspecified";
  experience_level: string | null;
  technology_category: string | null;
  closing_date: string | null;
  application_url: string;
  source: string;
  is_published: boolean;
  published_at: string;
  created_at: string;
}

export interface SavedOpportunity {
  id: string;
  user_id: string;
  opportunity_id: string;
  created_at: string;
}

export interface JobApplication {
  id: string;
  user_id: string;
  opportunity_id: string | null;
  title: string;
  organisation: string;
  status: "saved" | "applied" | "interviewing" | "offer" | "rejected" | "closed";
  notes: string | null;
  applied_at: string | null;
  updated_at: string;
}

export interface PortfolioProject {
  id: string;
  user_id: string;
  title: string;
  description: string;
  technologies: string[];
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  tier: "bronze" | "silver" | "gold";
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
  achievement?: Achievement;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  serial: string;
  issued_at: string;
  course?: Course;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface CvDocument {
  id: string;
  user_id: string;
  kind: "cv" | "cover_letter";
  title: string;
  content: string;
  updated_at: string;
}

export interface MentorApplication {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  headline: string;
  expertise: string[];
  background: string;
  years_experience: number | null;
  status: "pending" | "approved" | "rejected";
  review_notes: string | null;
  created_at: string;
}
