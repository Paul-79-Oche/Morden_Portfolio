import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useBootstrap } from '../../hooks/useBootstrap';

export interface SeoHeadProps {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
}

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string) {
  let element = document.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  image,
  type = 'website',
}) => {
  const { data: bootstrap } = useBootstrap();
  const location = useLocation();

  const seo = bootstrap?.seo;
  const siteSettings = bootstrap?.siteSettings;

  useEffect(() => {
    const siteName = siteSettings?.siteName || 'Paul Augustine Owoicho';
    const tagline = siteSettings?.tagline || 'Software Engineer & Builder';

    // 1. Calculate Document Title
    let finalTitle = `${siteName} — ${tagline}`;
    if (title) {
      if (seo?.metaTitleTemplate && seo.metaTitleTemplate.includes('{{title}}')) {
        finalTitle = seo.metaTitleTemplate.replace('{{title}}', title);
      } else {
        finalTitle = `${title} | ${siteName}`;
      }
    }
    document.title = finalTitle;

    // 2. Meta Description
    const finalDescription =
      description || seo?.defaultMetaDescription || tagline;
    setMetaTag('meta[name="description"]', 'name', 'description', finalDescription);

    // 3. Robots Directives
    const robots = `${seo?.robotsIndex !== false ? 'index' : 'noindex'}, ${
      seo?.robotsFollow !== false ? 'follow' : 'nofollow'
    }`;
    setMetaTag('meta[name="robots"]', 'name', 'robots', robots);

    // 4. Canonical URL
    const baseUrl = seo?.canonicalBaseUrl?.replace(/\/$/, '') || window.location.origin;
    const canonicalUrl = `${baseUrl}${location.pathname}`;
    setLinkTag('canonical', canonicalUrl);

    // 5. OpenGraph
    const ogImage = image || seo?.ogImageUrl || '';
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDescription);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', type);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', siteName);
    if (ogImage) {
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    }

    // 6. Twitter Card
    const twitterCard = seo?.twitterCardType || 'summary_large_image';
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', twitterCard);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDescription);
    if (seo?.twitterHandle) {
      setMetaTag('meta[name="twitter:site"]', 'name', 'twitter:site', seo.twitterHandle);
      setMetaTag('meta[name="twitter:creator"]', 'name', 'twitter:creator', seo.twitterHandle);
    }
    if (ogImage) {
      setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
    }
  }, [title, description, image, type, seo, siteSettings, location.pathname]);

  return null;
};

