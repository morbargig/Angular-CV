export const OWNER_EMAIL = 'morbargig@gmail.com';
export const PDF_LIMIT = 5 * 1024 * 1024;
export const DOCUMENT_PATH = 'publicCv/v1/files';
export const PDF_VERSIONS = [
  { id: 'english', label: 'English' },
  { id: 'hebrew', label: 'Hebrew' },
  { id: 'linkedin', label: 'LinkedIn' },
] as const;
export type PdfVersion = typeof PDF_VERSIONS[number]['id'];
export interface PdfDocument { name: string; content: string; updatedAt: number; }
export type PdfDocuments = Partial<Record<PdfVersion, PdfDocument>>;
export function isOwner(user: { email: string | null; emailVerified: boolean; providerData: { providerId: string }[] } | null): boolean {
  return !!user && user.email === OWNER_EMAIL && user.emailVerified && user.providerData.some(p => p.providerId === 'google.com');
}
export function validatePdf(bytes: Uint8Array): void {
  if (bytes.length > PDF_LIMIT) throw new Error('Choose a PDF no larger than 5 MB.');
  if (bytes.length < 5 || String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('This file is not a valid PDF.');
}

// Validate remote data before allocating a decoded copy or trusting a blob URL.
export function decodePdfDocument(value: unknown): Uint8Array {
  const doc = value as PdfDocument;
  if (!doc || typeof doc.content !== 'string' || doc.content.length > 4 * Math.ceil(PDF_LIMIT / 3) ||
      (doc.content.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(doc.content))) {
    throw new Error('Invalid saved PDF.');
  }
  const bytes = Uint8Array.from(atob(doc.content), ch => ch.charCodeAt(0));
  validatePdf(bytes);
  return bytes;
}
