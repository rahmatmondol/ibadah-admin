import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getCleanImageUrl(url: string | null): string | undefined {
  if (!url) return undefined;
  
  // Fix double URL issue if present (e.g. http://.../uploads/http://...)
  // The user provided example shows a nested URL pattern
  if (url.includes("/uploads/http")) {
      const parts = url.split("/uploads/http");
      if (parts.length > 1) {
          // Reconstruct the second part which is the actual URL
          return "http" + parts[1];
      }
  }
  
  return url.trim();
}
