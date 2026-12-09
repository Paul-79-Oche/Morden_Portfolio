import axios from 'axios';
import type {
  Page,
  Project,
  BlogPost,
  Experience,
  Education,
  Certification,
  Skill,
  Service,
  Testimonial,
  SiteSettings,
  SiteProfile,
  ThemeSettings,
  SeoSettings,
  Menu,
} from '@portfolio/types';

export interface BootstrapData {
  siteSettings: SiteSettings | null;
  profile: SiteProfile | null;
  theme: ThemeSettings | null;
  seo: SeoSettings | null;
  menus: {
    header: Menu | null;
    footer: Menu | null;
    mobile: Menu | null;
  };
}

export interface ResumeData {
  profile: SiteProfile | null;
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  skills: Skill[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string; // Anti-spam honeypot
}

const apiClient = axios.create({
  baseURL: '/api/v1/public',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => {
    // If backend returns { success: true, data: ... } unwrap it
    if (response.data && response.data.success !== undefined) {
      return response.data.data;
    }
    return response.data;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const fetchBootstrap = async (): Promise<BootstrapData> => {
  return apiClient.get('/bootstrap') as unknown as Promise<BootstrapData>;
};

export const fetchPage = async (slug: string, token?: string): Promise<Page> => {
  const url = token ? `/pages/${slug}?token=${encodeURIComponent(token)}` : `/pages/${slug}`;
  return apiClient.get(url) as unknown as Promise<Page>;
};

export const fetchProjects = async (params?: { category?: string }): Promise<Project[]> => {
  return apiClient.get('/projects', { params }) as unknown as Promise<Project[]>;
};

export const fetchProject = async (slug: string): Promise<Project> => {
  return apiClient.get(`/projects/${slug}`) as unknown as Promise<Project>;
};

export const fetchBlogPosts = async (params?: { page?: number; limit?: number; category?: string; tag?: string }): Promise<BlogPost[]> => {
  return apiClient.get('/blog', { params }) as unknown as Promise<BlogPost[]>;
};

export const fetchBlogPost = async (slug: string): Promise<BlogPost> => {
  return apiClient.get(`/blog/${slug}`) as unknown as Promise<BlogPost>;
};

export const fetchResume = async (): Promise<ResumeData> => {
  return apiClient.get('/resume') as unknown as Promise<ResumeData>;
};

export const fetchServices = async (): Promise<Service[]> => {
  return apiClient.get('/services') as unknown as Promise<Service[]>;
};

export const fetchTestimonials = async (): Promise<Testimonial[]> => {
  return apiClient.get('/testimonials') as unknown as Promise<Testimonial[]>;
};

export const submitContact = async (data: ContactPayload): Promise<{ success: boolean; message: string }> => {
  const response = await axios.post<{ success: boolean; message?: string }>('/api/v1/contact', data);
  return {
    success: true,
    message: response.data.message || 'Thank you for reaching out! Your message has been received.',
  };
};
