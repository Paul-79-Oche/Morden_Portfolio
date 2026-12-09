import { pgTable, text, timestamp, varchar, integer, boolean, jsonb } from 'drizzle-orm/pg-core';
import { sql, relations } from 'drizzle-orm';

// ─── Users & Sessions ────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: varchar('id', { length: 191 }).primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 50 }).notNull().default('admin'),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 191 }).primaryKey(),
  userId: varchar('user_id', { length: 191 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Project Categories & Projects ───────────────────────────────────────────

export const projectCategories = pgTable('project_categories', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const projects = pgTable('projects', {
  id: varchar('id', { length: 191 }).primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  shortDescription: varchar('short_description', { length: 300 }).notNull(),
  longDescription: text('long_description'),
  categoryId: varchar('category_id', { length: 191 }).references(() => projectCategories.id, { onDelete: 'set null' }),
  featuredImage: text('featured_image'),
  liveUrl: text('live_url'),
  repoUrl: text('repo_url'),
  role: varchar('role', { length: 100 }),
  client: varchar('client', { length: 100 }),
  startDate: varchar('start_date', { length: 50 }),
  endDate: varchar('end_date', { length: 50 }),
  technologies: jsonb('technologies').$type<string[]>().default([]).notNull(),
  challenge: text('challenge'),
  solution: text('solution'),
  results: text('results'),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const projectCategoriesRelations = relations(projectCategories, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  category: one(projectCategories, {
    fields: [projects.categoryId],
    references: [projectCategories.id],
  }),
}));

// ─── Skill Categories & Skills ───────────────────────────────────────────────

export const skillCategories = pgTable('skill_categories', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const skills = pgTable('skills', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  categoryId: varchar('category_id', { length: 191 }).references(() => skillCategories.id, { onDelete: 'set null' }),
  icon: varchar('icon', { length: 100 }),
  proficiency: integer('proficiency'),
  yearsExperience: integer('years_experience'),
  status: varchar('status', { length: 50 }).default('published').notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const skillCategoriesRelations = relations(skillCategories, ({ many }) => ({
  skills: many(skills),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  category: one(skillCategories, {
    fields: [skills.categoryId],
    references: [skillCategories.id],
  }),
}));

// ─── Services ────────────────────────────────────────────────────────────────

export const services = pgTable('services', {
  id: varchar('id', { length: 191 }).primaryKey(),
  title: varchar('title', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  description: text('description').notNull(),
  icon: varchar('icon', { length: 100 }),
  featured: boolean('featured').default(false).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  status: varchar('status', { length: 50 }).default('published').notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Experience ──────────────────────────────────────────────────────────────

export const experiences = pgTable('experiences', {
  id: varchar('id', { length: 191 }).primaryKey(),
  company: varchar('company', { length: 150 }).notNull(),
  position: varchar('position', { length: 150 }).notNull(),
  location: varchar('location', { length: 100 }),
  startDate: varchar('start_date', { length: 50 }).notNull(),
  endDate: varchar('end_date', { length: 50 }),
  currentPosition: boolean('current_position').default(false).notNull(),
  description: text('description').notNull(),
  achievements: jsonb('achievements').$type<string[]>().default([]).notNull(),
  technologies: jsonb('technologies').$type<string[]>().default([]).notNull(),
  companyLogo: text('company_logo'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Education ───────────────────────────────────────────────────────────────

export const education = pgTable('education', {
  id: varchar('id', { length: 191 }).primaryKey(),
  institution: varchar('institution', { length: 200 }).notNull(),
  qualification: varchar('qualification', { length: 150 }).notNull(),
  field: varchar('field', { length: 150 }).notNull(),
  startDate: varchar('start_date', { length: 50 }).notNull(),
  endDate: varchar('end_date', { length: 50 }),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Certifications ──────────────────────────────────────────────────────────

export const certifications = pgTable('certifications', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  issuingOrganization: varchar('issuing_organization', { length: 150 }).notNull(),
  issueDate: varchar('issue_date', { length: 50 }).notNull(),
  expirationDate: varchar('expiration_date', { length: 50 }),
  credentialId: varchar('credential_id', { length: 100 }),
  credentialUrl: text('credential_url'),
  certificateImage: text('certificate_image'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Testimonials ────────────────────────────────────────────────────────────

export const testimonials = pgTable('testimonials', {
  id: varchar('id', { length: 191 }).primaryKey(),
  personName: varchar('person_name', { length: 100 }).notNull(),
  position: varchar('position', { length: 100 }).notNull(),
  company: varchar('company', { length: 100 }).notNull(),
  testimonial: text('testimonial').notNull(),
  photo: text('photo'),
  sourceUrl: text('source_url'),
  featured: boolean('featured').default(false).notNull(),
  status: varchar('status', { length: 50 }).default('published').notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Pages & Page Blocks (Visual Page Builder) ───────────────────────────────

export const pages = pgTable('pages', {
  id: varchar('id', { length: 191 }).primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  excerpt: text('excerpt'),
  featuredImage: text('featured_image'),
  isHomepage: boolean('is_homepage').default(false).notNull(),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  seoTitle: varchar('seo_title', { length: 200 }),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const pageBlocks = pgTable('page_blocks', {
  id: varchar('id', { length: 191 }).primaryKey(),
  pageId: varchar('page_id', { length: 191 }).notNull().references(() => pages.id, { onDelete: 'cascade' }),
  blockType: varchar('block_type', { length: 50 }).notNull(),
  orderIndex: integer('order_index').default(0).notNull(),
  isVisible: boolean('is_visible').default(true).notNull(),
  settings: jsonb('settings').$type<Record<string, any>>().default({}).notNull(),
  content: jsonb('content').$type<Record<string, any>>().default({}).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const pagesRelations = relations(pages, ({ many }) => ({
  blocks: many(pageBlocks),
}));

export const pageBlocksRelations = relations(pageBlocks, ({ one }) => ({
  page: one(pages, {
    fields: [pageBlocks.pageId],
    references: [pages.id],
  }),
}));

// ─── Media Library ────────────────────────────────────────────────────────────

export const mediaFolders = pgTable('media_folders', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  parentId: varchar('parent_id', { length: 191 }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const mediaAssets = pgTable('media_assets', {
  id: varchar('id', { length: 191 }).primaryKey(),
  folderId: varchar('folder_id', { length: 191 }).references(() => mediaFolders.id, { onDelete: 'set null' }),
  cloudinaryPublicId: text('cloudinary_public_id').notNull().unique(),
  cloudinaryUrl: text('cloudinary_url').notNull(),
  format: varchar('format', { length: 50 }).notNull(),
  resourceType: varchar('resource_type', { length: 20 }).notNull().default('image'),
  originalFilename: varchar('original_filename', { length: 300 }).notNull(),
  displayName: varchar('display_name', { length: 300 }),
  altText: text('alt_text'),
  caption: text('caption'),
  description: text('description'),
  width: integer('width'),
  height: integer('height'),
  bytes: integer('bytes').notNull(),
  tags: jsonb('tags').$type<string[]>().default([]).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const mediaFoldersRelations = relations(mediaFolders, ({ many, one }) => ({
  assets: many(mediaAssets),
  parent: one(mediaFolders, {
    fields: [mediaFolders.parentId],
    references: [mediaFolders.id],
    relationName: 'folderChildren',
  }),
  children: many(mediaFolders, { relationName: 'folderChildren' }),
}));

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  folder: one(mediaFolders, {
    fields: [mediaAssets.folderId],
    references: [mediaFolders.id],
  }),
}));

// ─── Content Revisions & Publishing ──────────────────────────────────────────

export const contentRevisions = pgTable('content_revisions', {
  id: varchar('id', { length: 191 }).primaryKey(),
  entityType: varchar('entity_type', { length: 50 }).notNull(), // 'page' | 'project'
  entityId: varchar('entity_id', { length: 191 }).notNull(),
  versionNumber: integer('version_number').notNull(),
  title: varchar('title', { length: 255 }),
  snapshot: jsonb('snapshot').$type<Record<string, any>>().notNull(),
  changeSummary: text('change_summary'),
  authorId: varchar('author_id', { length: 191 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const contentRevisionsRelations = relations(contentRevisions, ({ one }) => ({
  author: one(users, {
    fields: [contentRevisions.authorId],
    references: [users.id],
  }),
}));

// ─── Audit Logs ──────────────────────────────────────────────────────────────

export const auditLogs = pgTable('audit_logs', {
  id: varchar('id', { length: 191 }).primaryKey(),
  userId: varchar('user_id', { length: 191 }).references(() => users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 100 }).notNull(), // 'login' | 'logout' | 'create' | 'update' | 'delete' | 'publish' | 'restore_revision'
  entityType: varchar('entity_type', { length: 50 }),
  entityId: varchar('entity_id', { length: 191 }),
  details: jsonb('details').$type<Record<string, any>>().default({}).notNull(),
  ipAddress: varchar('ip_address', { length: 100 }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

// ─── Navigation Menus ────────────────────────────────────────────────────────

export const menus = pgTable('menus', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  location: varchar('location', { length: 50 }).notNull().unique(), // 'header' | 'footer' | 'mobile'
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const menuItems = pgTable('menu_items', {
  id: varchar('id', { length: 191 }).primaryKey(),
  menuId: varchar('menuId', { length: 191 }).notNull().references(() => menus.id, { onDelete: 'cascade' }),
  label: varchar('label', { length: 100 }).notNull(),
  url: text('url').notNull(),
  target: varchar('target', { length: 20 }).default('_self').notNull(), // '_self' | '_blank'
  orderIndex: integer('order_index').default(0).notNull(),
  parentId: varchar('parent_id', { length: 191 }),
  isVisible: boolean('is_visible').default(true).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const menusRelations = relations(menus, ({ many }) => ({
  items: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  menu: one(menus, {
    fields: [menuItems.menuId],
    references: [menus.id],
  }),
}));

// ─── Global Site Settings ────────────────────────────────────────────────────

export const siteSettings = pgTable('site_settings', {
  id: varchar('id', { length: 191 }).primaryKey(), // 'default'
  siteName: varchar('site_name', { length: 200 }).notNull().default('Paul Augustine Owoicho Portfolio'),
  tagline: varchar('tagline', { length: 300 }).default('Senior Software Engineer & Full-Stack Architect'),
  logoUrl: text('logo_url'),
  faviconUrl: text('favicon_url'),
  footerText: text('footer_text').default('© 2026 Paul Augustine Owoicho. All rights reserved.'),
  maintenanceMode: boolean('maintenance_mode').default(false).notNull(),
  contactEmail: varchar('contact_email', { length: 255 }).default('paul@example.com'),
  contactPhone: varchar('contact_phone', { length: 100 }),
  contactLocation: varchar('contact_location', { length: 200 }).default('Lagos, Nigeria'),
  resumeUrl: text('resume_url'),
  socialLinks: jsonb('social_links').$type<Array<{ platform: string; url: string; label?: string }>>().default([]).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Site Profile (Paul Augustine Owoicho Brand Identity) ───────────────────

export const siteProfiles = pgTable('site_profiles', {
  id: varchar('id', { length: 191 }).primaryKey(), // 'default'
  fullName: varchar('full_name', { length: 200 }).notNull().default('Paul Augustine Owoicho'),
  professionalTitle: varchar('professional_title', { length: 200 }).notNull().default('Senior Software Engineer'),
  shortBio: text('short_bio'),
  longBio: text('long_bio'),
  profileImage: text('profile_image'),
  location: varchar('location', { length: 200 }).default('Lagos, Nigeria'),
  email: varchar('email', { length: 255 }).default('paul@example.com'),
  phone: varchar('phone', { length: 100 }),
  availabilityStatus: varchar('availability_status', { length: 100 }).default('Available for select opportunities'),
  resumeUrl: text('resume_url'),
  primaryCtaLabel: varchar('primary_cta_label', { length: 100 }).default('Explore Projects'),
  primaryCtaUrl: varchar('primary_cta_url', { length: 255 }).default('#projects'),
  secondaryCtaLabel: varchar('secondary_cta_label', { length: 100 }).default('Contact Me'),
  secondaryCtaUrl: varchar('secondary_cta_url', { length: 255 }).default('#contact'),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Theme Settings (UI System Design Tokens) ────────────────────────────────

export const themeSettings = pgTable('theme_settings', {
  id: varchar('id', { length: 191 }).primaryKey(), // 'default'
  primaryColor: varchar('primary_color', { length: 50 }).notNull().default('#4F46E5'),
  primaryDarkColor: varchar('primary_dark_color', { length: 50 }).notNull().default('#3730A3'),
  accentColor: varchar('accent_color', { length: 50 }).notNull().default('#E07A6F'),
  highlightColor: varchar('highlight_color', { length: 50 }).notNull().default('#F59E0B'),
  lightBg: varchar('light_bg', { length: 50 }).notNull().default('#F8FAFC'),
  lightSurface: varchar('light_surface', { length: 50 }).notNull().default('#FFFFFF'),
  lightText: varchar('light_text', { length: 50 }).notNull().default('#0F172A'),
  lightMuted: varchar('light_muted', { length: 50 }).notNull().default('#475569'),
  lightBorder: varchar('light_border', { length: 50 }).notNull().default('#E2E8F0'),
  darkBg: varchar('dark_bg', { length: 50 }).notNull().default('#0B1020'),
  darkSurface: varchar('dark_surface', { length: 50 }).notNull().default('#121A2F'),
  darkText: varchar('dark_text', { length: 50 }).notNull().default('#E2E8F0'),
  darkMuted: varchar('dark_muted', { length: 50 }).notNull().default('#94A3B8'),
  darkBorder: varchar('dark_border', { length: 50 }).notNull().default('#24304A'),
  borderRadius: varchar('border_radius', { length: 20 }).notNull().default('0.75rem'),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Global SEO Settings ─────────────────────────────────────────────────────

export const seoSettings = pgTable('seo_settings', {
  id: varchar('id', { length: 191 }).primaryKey(), // 'default'
  metaTitleTemplate: varchar('meta_title_template', { length: 200 }).notNull().default('%s | Paul Augustine Owoicho'),
  defaultMetaDescription: text('default_meta_description').default('Professional Personal Portfolio & Engineering Architecture by Paul Augustine Owoicho.'),
  canonicalBaseUrl: varchar('canonical_base_url', { length: 255 }).default('https://paulowoicho.dev'),
  ogImageUrl: text('og_image_url'),
  twitterHandle: varchar('twitter_handle', { length: 100 }).default('@paulowoicho'),
  twitterCardType: varchar('twitter_card_type', { length: 50 }).default('summary_large_image').notNull(),
  robotsIndex: boolean('robots_index').default(true).notNull(),
  robotsFollow: boolean('robots_follow').default(true).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── URL Redirects ───────────────────────────────────────────────────────────

export const redirects = pgTable('redirects', {
  id: varchar('id', { length: 191 }).primaryKey(),
  sourcePath: varchar('source_path', { length: 255 }).notNull().unique(),
  targetUrl: text('target_url').notNull(),
  statusCode: integer('status_code').default(301).notNull(), // 301 (Permanent) or 302 (Temporary)
  isActive: boolean('is_active').default(true).notNull(),
  hitCount: integer('hit_count').default(0).notNull(),
  lastAccessed: timestamp('last_accessed', { mode: 'string' }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Blog Engine & Taxonomies ────────────────────────────────────────────────

export const blogCategories = pgTable('blog_categories', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const blogTags = pgTable('blog_tags', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const blogPosts = pgTable('blog_posts', {
  id: varchar('id', { length: 191 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  excerpt: text('excerpt'),
  content: text('content').notNull().default(''),
  featuredImage: text('featured_image'),
  categoryId: varchar('category_id', { length: 191 }).references(() => blogCategories.id, { onDelete: 'set null' }),
  status: varchar('status', { length: 50 }).default('draft').notNull(), // 'draft' | 'published' | 'archived'
  publishedAt: timestamp('published_at', { mode: 'string' }),
  readingTimeMinutes: integer('reading_time_minutes').default(1).notNull(),
  seoTitle: varchar('seo_title', { length: 255 }),
  seoDescription: text('seo_description'),
  authorId: varchar('author_id', { length: 191 }).references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const blogPostTags = pgTable('blog_post_tags', {
  id: varchar('id', { length: 191 }).primaryKey(),
  postId: varchar('post_id', { length: 191 }).notNull().references(() => blogPosts.id, { onDelete: 'cascade' }),
  tagId: varchar('tag_id', { length: 191 }).notNull().references(() => blogTags.id, { onDelete: 'cascade' }),
});

export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({
  posts: many(blogPosts),
}));

export const blogTagsRelations = relations(blogTags, ({ many }) => ({
  postTags: many(blogPostTags),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  category: one(blogCategories, {
    fields: [blogPosts.categoryId],
    references: [blogCategories.id],
  }),
  author: one(users, {
    fields: [blogPosts.authorId],
    references: [users.id],
  }),
  postTags: many(blogPostTags),
}));

export const blogPostTagsRelations = relations(blogPostTags, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTags.postId],
    references: [blogPosts.id],
  }),
  tag: one(blogTags, {
    fields: [blogPostTags.tagId],
    references: [blogTags.id],
  }),
}));

// ─── Contact Messages & Leads ────────────────────────────────────────────────

export const contactMessages = pgTable('contact_messages', {
  id: varchar('id', { length: 191 }).primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(),
  status: varchar('status', { length: 50 }).default('unread').notNull(), // 'unread' | 'read' | 'replied' | 'archived'
  isStarred: boolean('is_starred').default(false).notNull(),
  ipAddress: varchar('ip_address', { length: 100 }),
  userAgent: text('user_agent'),
  repliedAt: timestamp('replied_at', { mode: 'string' }),
  createdAt: timestamp('created_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
});
