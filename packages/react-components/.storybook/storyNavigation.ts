import React from 'react';

function preventCrossDocumentNavigation(event: React.MouseEvent<HTMLDivElement>) {
  const anchor =
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>('a[href]')
      : null;

  if (!anchor) {
    return;
  }

  const destination = new URL(anchor.href);
  const current = window.location;
  const sameDocumentFragment =
    destination.href.includes('#') &&
    destination.origin === current.origin &&
    destination.pathname === current.pathname &&
    destination.search === current.search &&
    (!anchor.target || anchor.target === '_self');

  if (!sameDocumentFragment) {
    event.preventDefault();
  }
}

export function StoryNavigationBoundary({ children }: { children: React.ReactNode }) {
  return React.createElement(
    'div',
    {
      onClickCapture: preventCrossDocumentNavigation,
      onSubmitCapture: (event: React.FormEvent<HTMLDivElement>) => event.preventDefault(),
      style: { display: 'contents' },
    },
    children,
  );
}
