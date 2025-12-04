import { v4 as uuidv4 } from 'uuid';

export const generateDownloadId = (): string => {
  return uuidv4();
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const extractPlatform = (url: string): 'tiktok' | 'instagram' | 'facebook' | null => {
  const urlLower = url.toLowerCase();
  
  if (urlLower.includes('tiktok.com')) {
    return 'tiktok';
  } else if (urlLower.includes('instagram.com')) {
    return 'instagram';
  } else if (urlLower.includes('facebook.com')) {
    return 'facebook';
  }
  
  return null;
};

export const sanitizeFilename = (filename: string): string => {
  return filename
    .replace(/[/\\?%*:|"<>]/g, '_')
    .substring(0, 255)
    .trim();
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
