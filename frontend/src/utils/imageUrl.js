import { AppUrl } from '../lib/AppUrl';

export const getImageUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  return `${AppUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};
