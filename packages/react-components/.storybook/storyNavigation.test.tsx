import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { StoryNavigationBoundary } from './storyNavigation';

describe('StoryNavigationBoundary', () => {
  it('keeps link semantics and click handlers while blocking navigation by mouse and Enter', async () => {
    const onClick = vi.fn();
    render(
      <StoryNavigationBoundary>
        <a href="/another-page" onClick={onClick}>Another page</a>
      </StoryNavigationBoundary>,
    );

    const link = screen.getByRole('link', { name: 'Another page' });
    expect(link).toHaveAttribute('href', '/another-page');

    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    fireEvent(link, click);
    expect(click.defaultPrevented).toBe(true);

    link.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(onClick.mock.calls[1][0].defaultPrevented).toBe(true);
  });

  it('allows same-document fragment links, including skip links', () => {
    render(
      <StoryNavigationBoundary>
        <a href="#content">Skip to content</a>
      </StoryNavigationBoundary>,
    );

    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    fireEvent(screen.getByRole('link', { name: 'Skip to content' }), click);
    expect(click.defaultPrevented).toBe(false);
  });

  it('blocks form navigation while preserving submit handlers', () => {
    const onSubmit = vi.fn();
    render(
      <StoryNavigationBoundary>
        <form onSubmit={onSubmit}>
          <button type="submit">Search</button>
        </form>
      </StoryNavigationBoundary>,
    );

    const submit = new Event('submit', { bubbles: true, cancelable: true });
    fireEvent(screen.getByRole('button', { name: 'Search' }).closest('form')!, submit);
    expect(submit.defaultPrevented).toBe(true);
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
