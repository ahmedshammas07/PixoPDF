import raw from './toolsMeta.json';

export type CategoryId = 'convert' | 'organize' | 'optimize' | 'security' | 'extras';

export interface ToolMeta {
  slug: string;
  name: string;
  category: CategoryId;
  icon: string;
  status: 'live' | 'soon';
  popular: boolean;
  short: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  steps: string[];
  about: string[];
  faq: { q: string; a: string }[];
  related: string[];
}

export const tools = raw as unknown as ToolMeta[];

export const categories: { id: CategoryId; name: string; blurb: string }[] = [
  { id: 'convert', name: 'Convert', blurb: 'Change PDFs to images and images to PDFs.' },
  { id: 'organize', name: 'Organize PDF', blurb: 'Merge, split, extract, rotate and reorder pages.' },
  { id: 'optimize', name: 'Optimize PDF', blurb: 'Make PDF files smaller.' },
  { id: 'security', name: 'PDF Security', blurb: 'Work with password-protected PDFs.' },
  { id: 'extras', name: 'Image & Extras', blurb: 'Handy tools for pictures and QR codes.' },
];

export const getTool = (slug: string): ToolMeta | undefined => tools.find((t) => t.slug === slug);
export const popularTools = (): ToolMeta[] => tools.filter((t) => t.popular && t.status === 'live');
