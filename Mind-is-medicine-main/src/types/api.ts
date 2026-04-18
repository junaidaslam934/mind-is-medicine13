// Explore Content Types
export interface ExploreCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  subcategoriesCount?: number;
  sessionsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ExploreSubcategory {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  category?: ExploreCategory;
  isActive: boolean;
  sessionsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ExploreSession {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  type: ExploreSessionType;
  categoryId: string;
  subcategoryId: string;
  category?: ExploreCategory;
  subcategory?: ExploreSubcategory;
  mediaUrl?: string;
  thumbnailUrl?: string;
  isActive: boolean;
  isPremium: boolean;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export enum ExploreSessionType {
  AUDIO = "audio",
  VIDEO = "video",
  TEXT = "text",
  INTERACTIVE = "interactive"
}

// SOS Content Types
export interface SOSCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  distressType: DistressType;
  isActive: boolean;
  interventionsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface SOSIntervention {
  id: string;
  title: string;
  description: string;
  type: InterventionType;
  categoryId: string;
  category?: SOSCategory;
  content: string;
  mediaUrl?: string;
  duration?: number; // in minutes
  isActive: boolean;
  priority: number; // 1-5, 1 being highest priority
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export enum DistressType {
  ANXIETY = "anxiety",
  DEPRESSION = "depression",
  PANIC = "panic",
  STRESS = "stress",
  TRAUMA = "trauma",
  GENERAL = "general"
}

export enum InterventionType {
  BREATHING = "breathing",
  GROUNDING = "grounding",
  MEDITATION = "meditation",
  AFFIRMATION = "affirmation",
  EXERCISE = "exercise",
  CONTACT = "contact",
  RESOURCE = "resource"
}

// Common API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// User Types (if needed for explore/sos content)
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export enum UserRole {
  ADMIN = "admin",
  USER = "user",
  MODERATOR = "moderator"
}