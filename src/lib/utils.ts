import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getCleanImageUrl(url: string | null): string | undefined {
  if (!url) return undefined;
  
  // Fix double URL issue if present (e.g. http://.../uploads/http://...)
  if (url.includes("/uploads/http")) {
      const parts = url.split("/uploads/http");
      if (parts.length > 1) {
          return "http" + parts[1];
      }
  }

  // Handle relative URLs
  if (url.startsWith('/uploads/')) {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
    try {
      // If API base URL is a full URL, use its origin
      if (apiBaseUrl.startsWith('http')) {
        const urlObj = new URL(apiBaseUrl);
        // Remove trailing slash from origin if present (origin usually doesn't have it)
        // and ensure url starts with slash
        return `${urlObj.origin}${url}`;
      }
      // If API base URL is relative or empty, just return the path
      return url;
    } catch (e) {
      return url;
    }
  }
  
  return url.trim();
}
