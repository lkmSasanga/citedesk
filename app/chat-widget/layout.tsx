import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat widget',
  description: 'Embeddable chat UI for iframe / widget integrations.',
};

export default function ChatWidgetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
