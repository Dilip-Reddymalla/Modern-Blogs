/**
 * Optimizes ImageKit URLs on the fly (WebP/AVIF auto format, resized width, quality 80).
 * Non-ImageKit URLs are returned untouched.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('ik.imagekit.io') || url.includes('tr=')) {
    return url;
  }
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}tr=w-${width},q-80,f-auto`;
}
