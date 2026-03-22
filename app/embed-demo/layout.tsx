import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Embed preview',
  description: 'Preview the chatbot as a bottom-right widget on a sample page.',
};

export default function EmbedDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
