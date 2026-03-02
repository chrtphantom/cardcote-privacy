import { RIFTBOUND_CODES } from '../constants/cardConstants';

export const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export const cleanCardText = (text) => {
  if (!text) return '';
  let cleaned = stripHtml(text);
  Object.entries(RIFTBOUND_CODES).forEach(([code, symbol]) => {
    cleaned = cleaned.replace(new RegExp(code.replace(/:/g, '\\:'), 'g'), symbol);
  });
  return cleaned;
};
