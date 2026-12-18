import type { Metadata } from 'next';
import { PAGES } from '@/lib/site';

const page = PAGES['/matching/'];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: '/matching/' },
  openGraph: { url: '/matching/', title: page.title, description: page.description },
  twitter: { title: page.title, description: page.description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
