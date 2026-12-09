/**
 * @portfolio/validation
 *
 * Shared Zod validation schemas for the Paul Augustine Owoicho Portfolio CMS.
 * Schemas are added here as CMS features are implemented in subsequent prompts.
 */

import { z } from 'zod';

// ─── Re-export Zod ───────────────────────────────────────────────────────────

export { z };

// ─── Common Schemas ──────────────────────────────────────────────────────────

export const SlugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens');

export const ContentStatusSchema = z.enum([
  'draft',
  'published',
  'archived',
  'trashed',
  'scheduled',
]);

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().positive().max(100).default(20),
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// ─── API Query ───────────────────────────────────────────────────────────────

export const SearchQuerySchema = z.object({
  q: z.string().max(200).optional(),
  status: ContentStatusSchema.optional(),
});

// ─── Content Schemas ──────────────────────────────────────────────────────────

export const ProjectCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  slug: SlugSchema,
  description: z.string().max(500).optional().nullable(),
  displayOrder: z.coerce.number().int().default(0),
});

export const ProjectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  slug: SlugSchema,
  shortDescription: z.string().min(1, 'Short description is required').max(300),
  longDescription: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  featuredImage: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  liveUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  repoUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  role: z.string().max(100).optional().nullable(),
  client: z.string().max(100).optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  technologies: z.array(z.string()).default([]),
  challenge: z.string().optional().nullable(),
  solution: z.string().optional().nullable(),
  results: z.string().optional().nullable(),
  status: ContentStatusSchema.default('draft'),
  displayOrder: z.coerce.number().int().default(0),
});

export const SkillCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  slug: SlugSchema,
  displayOrder: z.coerce.number().int().default(0),
});

export const SkillSchema = z.object({
  name: z.string().min(1, 'Skill name is required').max(100),
  categoryId: z.string().optional().nullable(),
  icon: z.string().max(100).optional().nullable(),
  proficiency: z.coerce.number().min(0).max(100).optional().nullable(),
  yearsExperience: z.coerce.number().min(0).max(50).optional().nullable(),
  status: ContentStatusSchema.default('published'),
  displayOrder: z.coerce.number().int().default(0),
});

export const ServiceSchema = z.object({
  title: z.string().min(1, 'Title is required').max(150),
  slug: SlugSchema,
  description: z.string().min(1, 'Description is required').max(1000),
  icon: z.string().max(100).optional().nullable(),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().default(0),
  status: ContentStatusSchema.default('published'),
});

export const ExperienceSchema = z.object({
  company: z.string().min(1, 'Company is required').max(150),
  position: z.string().min(1, 'Position is required').max(150),
  location: z.string().max(100).optional().nullable(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().nullable(),
  currentPosition: z.boolean().default(false),
  description: z.string().min(1, 'Description is required'),
  achievements: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  companyLogo: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  displayOrder: z.coerce.number().int().default(0),
});

export const EducationSchema = z.object({
  institution: z.string().min(1, 'Institution is required').max(200),
  qualification: z.string().min(1, 'Qualification is required').max(150),
  field: z.string().min(1, 'Field of study is required').max(150),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  displayOrder: z.coerce.number().int().default(0),
});

export const CertificationSchema = z.object({
  name: z.string().min(1, 'Certification name is required').max(200),
  issuingOrganization: z.string().min(1, 'Issuing organization is required').max(150),
  issueDate: z.string().min(1, 'Issue date is required'),
  expirationDate: z.string().optional().nullable(),
  credentialId: z.string().max(100).optional().nullable(),
  credentialUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  certificateImage: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  displayOrder: z.coerce.number().int().default(0),
});

export const TestimonialSchema = z.object({
  personName: z.string().min(1, 'Name is required').max(100),
  position: z.string().min(1, 'Position is required').max(100),
  company: z.string().min(1, 'Company is required').max(100),
  testimonial: z.string().min(1, 'Testimonial text is required'),
  photo: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  sourceUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  featured: z.boolean().default(false),
  status: ContentStatusSchema.default('published'),
  displayOrder: z.coerce.number().int().default(0),
});

// ─── Visual Page Builder Schemas ─────────────────────────────────────────────

export const BlockTypeSchema = z.enum([
  'hero',
  'stats',
  'about',
  'projects',
  'skills',
  'services',
  'experience',
  'testimonials',
  'contact_cta',
  'rich_text',
]);

export const PageBlockSchema = z.object({
  id: z.string().optional(),
  blockType: BlockTypeSchema,
  orderIndex: z.coerce.number().int().default(0),
  isVisible: z.boolean().default(true),
  settings: z.record(z.any()).default({}),
  content: z.record(z.any()).default({}),
});

export const PageSchema = z.object({
  title: z.string().min(1, 'Page title is required').max(200),
  slug: SlugSchema,
  excerpt: z.string().max(500).optional().nullable(),
  featuredImage: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  isHomepage: z.boolean().default(false),
  status: ContentStatusSchema.default('draft'),
  seoTitle: z.string().max(200).optional().nullable(),
  seoDescription: z.string().max(500).optional().nullable(),
  blocks: z.array(PageBlockSchema).optional(),
});

// ─── Media Library Schemas ───────────────────────────────────────────────────

export const CreateFolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(200),
  parentId: z.string().optional().nullable(),
});

export const UpdateMediaAssetSchema = z.object({
  displayName: z.string().max(300).optional().nullable(),
  altText: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  folderId: z.string().optional().nullable(),
});

// ─── Revision & Audit Log Schemas ────────────────────────────────────────────

export const CreateRevisionSchema = z.object({
  entityType: z.string().min(1),
  entityId: z.string().min(1),
  title: z.string().optional().nullable(),
  changeSummary: z.string().optional().nullable(),
  snapshot: z.record(z.any()),
});

export const RestoreRevisionSchema = z.object({
  changeSummary: z.string().optional().nullable(),
});

export const AuditLogQuerySchema = PaginationQuerySchema.extend({
  userId: z.string().optional(),
  action: z.string().optional(),
  entityType: z.string().optional(),
});

// ─── Navigation Menu Schemas ─────────────────────────────────────────────────

export const MenuItemSchema = z.object({
  label: z.string().min(1, 'Label is required').max(100),
  url: z.string().min(1, 'URL is required'),
  target: z.enum(['_self', '_blank']).default('_self'),
  orderIndex: z.coerce.number().int().default(0),
  parentId: z.string().optional().nullable(),
  isVisible: z.boolean().default(true),
});

export const MenuSchema = z.object({
  name: z.string().min(1, 'Menu name is required').max(100),
  location: z.enum(['header', 'footer', 'mobile']),
});

export const MenuItemsBatchSchema = z.object({
  items: z.array(MenuItemSchema),
});

// ─── Site Settings Schemas ───────────────────────────────────────────────────

export const SiteSettingsSchema = z.object({
  siteName: z.string().min(1).max(200).optional(),
  tagline: z.string().max(300).optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  faviconUrl: z.string().optional().nullable(),
  footerText: z.string().optional().nullable(),
  maintenanceMode: z.boolean().optional(),
  contactEmail: z.string().email('Must be a valid email').optional().nullable().or(z.literal('')),
  contactPhone: z.string().max(100).optional().nullable(),
  contactLocation: z.string().max(200).optional().nullable(),
  resumeUrl: z.string().optional().nullable(),
  socialLinks: z.array(z.object({
    platform: z.string().min(1),
    url: z.string().min(1),
    label: z.string().optional(),
  })).optional(),
});

// ─── Site Profile Schemas ────────────────────────────────────────────────────

export const SiteProfileSchema = z.object({
  fullName: z.string().min(1).max(200).optional(),
  professionalTitle: z.string().min(1).max(200).optional(),
  shortBio: z.string().optional().nullable(),
  longBio: z.string().optional().nullable(),
  profileImage: z.string().optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  email: z.string().email('Must be a valid email').optional().nullable().or(z.literal('')),
  phone: z.string().max(100).optional().nullable(),
  availabilityStatus: z.string().max(100).optional().nullable(),
  resumeUrl: z.string().optional().nullable(),
  primaryCtaLabel: z.string().max(100).optional().nullable(),
  primaryCtaUrl: z.string().max(255).optional().nullable(),
  secondaryCtaLabel: z.string().max(100).optional().nullable(),
  secondaryCtaUrl: z.string().max(255).optional().nullable(),
});

// ─── Theme Settings Schemas ──────────────────────────────────────────────────

const hexColorPattern = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const HexColorSchema = z.string().regex(hexColorPattern, 'Must be a valid hex color');

export const ThemeSettingsSchema = z.object({
  primaryColor: HexColorSchema.optional(),
  primaryDarkColor: HexColorSchema.optional(),
  accentColor: HexColorSchema.optional(),
  highlightColor: HexColorSchema.optional(),
  lightBg: HexColorSchema.optional(),
  lightSurface: HexColorSchema.optional(),
  lightText: HexColorSchema.optional(),
  lightMuted: HexColorSchema.optional(),
  lightBorder: HexColorSchema.optional(),
  darkBg: HexColorSchema.optional(),
  darkSurface: HexColorSchema.optional(),
  darkText: HexColorSchema.optional(),
  darkMuted: HexColorSchema.optional(),
  darkBorder: HexColorSchema.optional(),
  borderRadius: z.string().max(20).optional(),
});

// ─── SEO & Redirect Schemas ──────────────────────────────────────────────────

export const SeoSettingsSchema = z.object({
  metaTitleTemplate: z.string().min(1).max(200).optional(),
  defaultMetaDescription: z.string().max(500).optional().nullable(),
  canonicalBaseUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  ogImageUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  twitterHandle: z.string().max(100).optional().nullable(),
  twitterCardType: z.enum(['summary', 'summary_large_image']).optional(),
  robotsIndex: z.boolean().optional(),
  robotsFollow: z.boolean().optional(),
});

export const RedirectSchema = z.object({
  sourcePath: z
    .string()
    .min(1, 'Source path is required')
    .max(255)
    .regex(/^\/[a-zA-Z0-9_\-\/.]*$/, 'Source path must start with / and be a valid relative path'),
  targetUrl: z.string().min(1, 'Target URL is required'),
  statusCode: z.coerce.number().int().refine((val) => val === 301 || val === 302, {
    message: 'Status code must be 301 (Permanent) or 302 (Temporary)',
  }).default(301),
  isActive: z.boolean().default(true),
});

export const RedirectQuerySchema = PaginationQuerySchema.extend({
  q: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
});

// ─── Blog Engine Schemas ─────────────────────────────────────────────────────

export const BlogCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  slug: SlugSchema,
  description: z.string().max(500).optional().nullable(),
  displayOrder: z.coerce.number().int().default(0),
});

export const BlogTagSchema = z.object({
  name: z.string().min(1, 'Tag name is required').max(100),
  slug: SlugSchema,
});

export const BlogPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: SlugSchema,
  excerpt: z.string().max(500).optional().nullable(),
  content: z.string().min(1, 'Article content is required'),
  featuredImage: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  categoryId: z.string().optional().nullable(),
  status: ContentStatusSchema.default('draft'),
  publishedAt: z.string().optional().nullable(),
  readingTimeMinutes: z.coerce.number().int().min(1).default(1),
  seoTitle: z.string().max(255).optional().nullable(),
  seoDescription: z.string().max(500).optional().nullable(),
  tagIds: z.array(z.string()).default([]),
});

export const BlogQuerySchema = PaginationQuerySchema.extend({
  q: z.string().optional(),
  status: ContentStatusSchema.optional(),
  categoryId: z.string().optional(),
  tagId: z.string().optional(),
});

// ─── Contact Message Schemas ─────────────────────────────────────────────────

export const ContactMessageStatusSchema = z.enum(['unread', 'read', 'replied', 'archived']);

export const ContactMessageSubmitSchema = z.object({
  name: z.string().min(1, 'Name is required').max(150),
  email: z.string().email('Valid email address is required').max(255),
  subject: z.string().min(1, 'Subject is required').max(255),
  message: z.string().min(5, 'Message must be at least 5 characters').max(5000),
  honeypot: z.string().max(0, 'Spam detected').optional().or(z.literal('')),
});

export const ContactMessageUpdateSchema = z.object({
  status: ContactMessageStatusSchema.optional(),
  isStarred: z.boolean().optional(),
});

export const ContactMessageQuerySchema = PaginationQuerySchema.extend({
  q: z.string().optional(),
  status: ContactMessageStatusSchema.optional(),
  isStarred: z.coerce.boolean().optional(),
});
