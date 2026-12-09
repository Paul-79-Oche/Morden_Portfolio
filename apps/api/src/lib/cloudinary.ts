/**
 * cloudinary.ts — Cloudinary SDK configuration
 *
 * Provides a pre-configured Cloudinary v2 instance.
 * Credentials are loaded from environment variables (server-side only).
 */

import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';

cloudinary.config({
  cloud_name: config.cloudinaryCloudName,
  api_key: config.cloudinaryApiKey,
  api_secret: config.cloudinaryApiSecret,
  secure: true,
});

export { cloudinary };

