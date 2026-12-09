/**
 * @portfolio/types
 *
 * Shared TypeScript type definitions for the Paul Augustine Owoicho Portfolio CMS.
 * Types are added here as CMS features are implemented in subsequent prompts.
 */

// ─── Content Status ──────────────────────────────────────────────────────────

export type ContentStatus = 'draft' | 'published' | 'archived' | 'trashed' | 'scheduled';

// ─── Common Base ─────────────────────────────────────────────────────────────

export interface BaseEntity {
  id: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// ─── Authentication ──────────────────────────────────────────────────────────

export interface User extends BaseEntity {
  email: string;
  name: string;
  role: string;
}

export interface AuthSession {
  user: User;
}

// ─── API Response Envelope ───────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, any>;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

// ─── Health ──────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'error';
  version: string;
  timestamp: string;
}

// ─── Portfolio Content Types ──────────────────────────────────────────────────

export interface ProjectCategory extends BaseEntity {
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
}

export interface Project extends BaseEntity {
  title: string;
  slug: string;
  shortDescription: string;
  longDescription?: string | null;
  categoryId?: string | null;
  category?: ProjectCategory | null;
  featuredImage?: string | null;
  liveUrl?: string | null;
  repoUrl?: string | null;
  role?: string | null;
  client?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  technologies: string[];
  challenge?: string | null;
  solution?: string | null;
  results?: string | null;
  status: ContentStatus;
  displayOrder: number;
}

export interface SkillCategory extends BaseEntity {
  name: string;
  slug: string;
  displayOrder: number;
}

export interface Skill extends BaseEntity {
  name: string;
  categoryId?: string | null;
  category?: SkillCategory | null;
  icon?: string | null;
  proficiency?: number | null;
  yearsExperience?: number | null;
  status: ContentStatus;
  displayOrder: number;
}

export interface Service extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  icon?: string | null;
  featured: boolean;
  displayOrder: number;
  status: ContentStatus;
}

export interface Experience extends BaseEntity {
  company: string;
  position: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  currentPosition: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
  companyLogo?: string | null;
  displayOrder: number;
}

export interface Education extends BaseEntity {
  institution: string;
  qualification: string;
  field: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  displayOrder: number;
}

export interface Certification extends BaseEntity {
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expirationDate?: string | null;
  credentialId?: string | null;
  credentialUrl?: string | null;
  certificateImage?: string | null;
  displayOrder: number;
}

export interface Testimonial extends BaseEntity {
  personName: string;
  position: string;
  company: string;
  testimonial: string;
  photo?: string | null;
  sourceUrl?: string | null;
  featured: boolean;
  status: ContentStatus;
  displayOrder: number;
}

// ─── Visual Page Builder Types ───────────────────────────────────────────────

export type BlockType =
  | 'hero'
  | 'stats'
  | 'about'
  | 'projects'
  | 'skills'
  | 'services'
  | 'experience'
  | 'testimonials'
  | 'contact_cta'
  | 'rich_text';

export interface HeroBlockContent {
  eyebrow?: string;
  title: string;
  description: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  avatarUrl?: string;
}

export interface StatsItem {
  value: string;
  suffix?: string;
  label: string;
}

export interface StatsBlockContent {
  items: StatsItem[];
}

export interface AboutBlockContent {
  headline: string;
  bio: string;
  experienceYears?: number;
  location?: string;
  resumeUrl?: string;
}

export interface ShowcaseBlockContent {
  headline: string;
  subheadline?: string;
  filterCategory?: string;
  limit?: number;
  layout?: 'grid' | 'carousel';
}

export interface ContactCtaBlockContent {
  headline: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
  email?: string;
}

export interface RichTextBlockContent {
  headline?: string;
  body: string;
}

export interface PageBlock<T = Record<string, any>> extends BaseEntity {
  pageId: string;
  blockType: BlockType;
  orderIndex: number;
  isVisible: boolean;
  settings: Record<string, any>;
  content: T;
}

export interface Page extends BaseEntity {
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  isHomepage: boolean;
  status: ContentStatus;
  seoTitle?: string | null;
  seoDescription?: string | null;
  blocks?: PageBlock[];
  blockCount?: number;
}

// ─── Media Library ───────────────────────────────────────────────────────────

export type MediaResourceType = 'image' | 'video' | 'raw';

export interface MediaFolder extends BaseEntity {
  name: string;
  slug: string;
  parentId?: string | null;
  assetCount?: number;
}

export interface MediaAsset extends BaseEntity {
  folderId?: string | null;
  folder?: MediaFolder | null;
  cloudinaryPublicId: string;
  cloudinaryUrl: string;
  format: string;
  resourceType: MediaResourceType;
  originalFilename: string;
  displayName?: string | null;
  altText?: string | null;
  caption?: string | null;
  description?: string | null;
  width?: number | null;
  height?: number | null;
  bytes: number;
  tags: string[];
}

// ─── Content Revisions & Publishing ──────────────────────────────────────────

export interface ContentRevision {
  id: string;
  entityType: 'page' | 'project' | string;
  entityId: string;
  versionNumber: number;
  title?: string | null;
  snapshot: Record<string, any>;
  changeSummary?: string | null;
  authorId: string;
  author?: User | null;
  createdAt: string;
}

// ─── Audit Logging ───────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  userId?: string | null;
  user?: User | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  details: Record<string, any>;
  ipAddress?: string | null;
  createdAt: string;
}

// ─── Navigation Menus ────────────────────────────────────────────────────────

export interface MenuItem extends BaseEntity {
  menuId: string;
  label: string;
  url: string;
  target: '_self' | '_blank';
  orderIndex: number;
  parentId?: string | null;
  isVisible: boolean;
}

export interface Menu extends BaseEntity {
  name: string;
  location: 'header' | 'footer' | 'mobile' | string;
  items?: MenuItem[];
}

// ─── Site Settings & Profile ─────────────────────────────────────────────────

export interface SocialLink {
  platform: string;
  url: string;
  label?: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  footerText?: string | null;
  maintenanceMode: boolean;
  contactEmail?: string | null;
  contactPhone?: string | null;
  contactLocation?: string | null;
  resumeUrl?: string | null;
  socialLinks: SocialLink[];
  updatedAt: string;
}

export interface SiteProfile {
  id: string;
  fullName: string;
  professionalTitle: string;
  shortBio?: string | null;
  longBio?: string | null;
  profileImage?: string | null;
  location?: string | null;
  email?: string | null;
  phone?: string | null;
  availabilityStatus?: string | null;
  resumeUrl?: string | null;
  primaryCtaLabel?: string | null;
  primaryCtaUrl?: string | null;
  secondaryCtaLabel?: string | null;
  secondaryCtaUrl?: string | null;
  updatedAt: string;
}

// ─── Theme Settings ──────────────────────────────────────────────────────────

export interface ThemeSettings {
  id: string;
  primaryColor: string;
  primaryDarkColor: string;
  accentColor: string;
  highlightColor: string;
  lightBg: string;
  lightSurface: string;
  lightText: string;
  lightMuted: string;
  lightBorder: string;
  darkBg: string;
  darkSurface: string;
  darkText: string;
  darkMuted: string;
  darkBorder: string;
  borderRadius: string;
  updatedAt: string;
}

// ─── SEO Settings & URL Redirects ────────────────────────────────────────────

export interface SeoSettings {
  id: string;
  metaTitleTemplate: string;
  defaultMetaDescription?: string | null;
  canonicalBaseUrl?: string | null;
  ogImageUrl?: string | null;
  twitterHandle?: string | null;
  twitterCardType: 'summary' | 'summary_large_image' | string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  updatedAt: string;
}

export interface Redirect extends BaseEntity {
  sourcePath: string;
  targetUrl: string;
  statusCode: number;
  isActive: boolean;
  hitCount: number;
  lastAccessed?: string | null;
}

// ─── Blog Engine & Taxonomies ────────────────────────────────────────────────

export interface BlogCategory extends BaseEntity {
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
  postCount?: number;
}

export interface BlogTag extends BaseEntity {
  name: string;
  slug: string;
  postCount?: number;
}

export interface BlogPost extends BaseEntity {
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  featuredImage?: string | null;
  categoryId?: string | null;
  category?: BlogCategory | null;
  status: ContentStatus;
  publishedAt?: string | null;
  readingTimeMinutes: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  authorId?: string | null;
  author?: User | null;
  tags?: BlogTag[];
  tagIds?: string[];
}

// ─── Contact Messages & Leads ────────────────────────────────────────────────

export type ContactMessageStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface ContactMessage extends BaseEntity {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  isStarred: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
  repliedAt?: string | null;
}

// ─── Public Content Delivery API Contracts ───────────────────────────────────

export interface PublicBootstrapData {
  siteSettings: SiteSettings;
  profile: SiteProfile;
  theme: ThemeSettings;
  seo: SeoSettings;
  menus: {
    header?: Menu | null;
    footer?: Menu | null;
    mobile?: Menu | null;
  };
}

export interface PublicPageData {
  page: Page;
  blocks: PageBlock[];
}

export interface PublicResumeData {
  profile: SiteProfile;
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  skills: Skill[];
}

export interface PreviewTokenResponse {
  token: string;
  expiresAt: string;
  previewUrl: string;
}
