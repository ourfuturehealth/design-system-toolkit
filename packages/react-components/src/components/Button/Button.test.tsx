import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { createRef, type MouseEvent } from 'react';

describe('Button', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });

    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('ofh-button');
  });

  describe('variants', () => {
    const variants = [
      'contained',
      'destructive',
      'outlined',
      'ghost',
      'ghost-inverted',
      'text',
      'text-inverted',
    ] as const;

    variants.forEach((variant) => {
      it(`applies ${variant} variant class`, () => {
        render(<Button variant={variant}>{variant} Button</Button>);
        const button = screen.getByRole('button', {
          name: new RegExp(variant, 'i'),
        });

        expect(button).toHaveClass(`ofh-button--${variant}`);
      });
    });
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click me</Button>);
    const button = screen.getByRole('button');

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    render(<Button className="custom-class">Button</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass('custom-class');
  });

  it('renders as anchor tag when href is provided', () => {
    render(<Button href="https://example.com">Link Button</Button>);
    const link = screen.getByRole('link', { name: /link button/i });

    expect(link).toBeInTheDocument();
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveClass('ofh-button');
  });

  it('applies variant class to anchor element', () => {
    render(
      <Button href="#test" variant="outlined">
        Link
      </Button>,
    );
    const link = screen.getByRole('link');

    expect(link).toHaveClass('ofh-button--outlined');
  });

  it('supports disabled state for buttons', () => {
    render(<Button disabled>Disabled Button</Button>);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
  });

  it('forwards ref to button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Button</Button>);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.tagName).toBe('BUTTON');
  });

  it('forwards ref to anchor element when href is provided', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Button ref={ref} href="#test">
        Link
      </Button>,
    );

    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    expect(ref.current?.tagName).toBe('A');
  });

  it('is keyboard accessible as button', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Button</Button>);
    const button = screen.getByRole('button');

    await user.tab();
    expect(button).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(handleClick).toHaveBeenCalledTimes(2);
  });

  it('passes through additional button attributes', () => {
    render(
      <Button type="submit" name="submitBtn" value="submit">
        Submit
      </Button>,
    );
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('name', 'submitBtn');
    expect(button).toHaveAttribute('value', 'submit');
  });

  it('passes through additional anchor attributes', () => {
    render(
      <Button href="https://example.com" target="_blank" rel="noopener">
        External Link
      </Button>,
    );
    const link = screen.getByRole('link');

    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('adds safe rel values to new-window links', () => {
    render(
      <Button href="https://example.com" target="_blank" rel="external">
        External Link
      </Button>,
    );
    const link = screen.getByRole('link');

    expect(link).toHaveAttribute('rel', 'external noopener noreferrer');
  });
  it('renders no icon when omitted or empty', () => {
    const { rerender } = render(<Button>Continue</Button>);
    expect(screen.getByRole('button').querySelector('svg')).toBeNull();

    rerender(<Button iconName="">Continue</Button>);
    expect(screen.getByRole('button').querySelector('svg')).toBeNull();
  });

  it.each(['Search', 'ArrowCircleRightColour'])('renders %s as a decorative trailing icon', (name) => {
    render(<Button iconName={name}>Continue</Button>);
    const button = screen.getByRole('button', { name: 'Continue' });
    const icon = button.querySelector('svg');
    expect(icon).toHaveClass('ofh-icon--responsive-32');
    expect(icon).toHaveClass(`ofh-icon--${name}`);
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('focusable', 'false');
    expect(icon?.querySelector('g')).toBeInTheDocument();
    expect(button.querySelector('.ofh-button__label')?.nextElementSibling).toBe(icon);
  });

  it('keeps mixed inline children together before the icon', () => {
    render(<Button iconName="InfoOutline">Save <strong>and</strong> continue</Button>);
    const button = screen.getByRole('button', { name: 'Save and continue' });
    expect(button.querySelectorAll('.ofh-button__label')).toHaveLength(1);
    expect(button.querySelector('.ofh-button__label strong')).toHaveTextContent('and');
    expect(button.querySelector('.ofh-button__label')?.nextElementSibling).toBe(button.querySelector('svg'));
  });

  it('keeps destructive link semantics and keyboard activation with an icon', async () => {
    const handleClick = vi.fn((event: MouseEvent<HTMLAnchorElement>) => event.preventDefault());
    const user = userEvent.setup();
    render(<Button href="#next" variant="destructive" iconName="Search" onClick={handleClick}>Next</Button>);
    const link = screen.getByRole('link', { name: 'Next' });
    expect(link).toHaveClass('ofh-button--destructive');
    expect(link).toHaveAttribute('href', '#next');
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await user.tab();
    expect(link).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('keeps a disabled native button inert with an icon', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(<Button disabled iconName="Close" variant="destructive" onClick={handleClick}>Remove</Button>);
    const button = screen.getByRole('button', { name: 'Remove' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

});
