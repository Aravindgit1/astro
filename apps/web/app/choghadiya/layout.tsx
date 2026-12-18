import type { Metadata } from 'next';
import { PAGES } from '@/lib/site';

const page = PAGES['/choghadiya/'];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: '/choghadiya/' },
  openGraph: { url: '/choghadiya/', title: page.title, description: page.description },
  twitter: { title: page.title, description: page.description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
