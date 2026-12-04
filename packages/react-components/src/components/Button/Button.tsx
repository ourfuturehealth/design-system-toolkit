import React from 'react';
import { mergeRelTokens } from '../../internal/mergeRelTokens';
import { Icon } from '../Icon';
import styles from './Button.module.scss';

// Base props shared between button and anchor variants
interface BaseButtonProps {
  /**
   * Button variant/style
   */
  variant?:
    | 'contained'
    | 'destructive'
    | 'outlined'
    | 'ghost'
    | 'ghost-inverted'
    | 'text'
    | 'text-inverted';
  /**
   * Button content
   */
  children: React.ReactNode;
  /** Decorative trailing icon from the toolkit icon set. */
  iconName?: string;
}

// Button element props
interface ButtonElementProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'ref'>,
    BaseButtonProps {
  /**
   * Ref forwarding for button element
   */
  ref?: React.Ref<HTMLButtonElement>;
}

// Anchor element props
interface AnchorElementProps
  extends
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'ref'>,
    BaseButtonProps {
  /**
   * URL to navigate to (renders as anchor tag)
   */
  href: string;
  /**
   * Ref forwarding for anchor element
   */
  ref?: React.Ref<HTMLAnchorElement>;
}

export type ButtonProps = ButtonElementProps | AnchorElementProps;

export const Button = ({
  variant = 'contained',
  className = '',
  children,
  iconName,
  ref,
  ...props
}: ButtonProps) => {
  const buttonClasses = [
    'ofh-button', // Existing OFH design system class
    styles.button, // Our component-specific styles
    `ofh-button--${variant}`, // Variant classes
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Render as anchor if href is provided
  if ('href' in props && props.href) {
    const anchorProps = props as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    const safeAnchorProps = {
      ...anchorProps,
      rel: mergeRelTokens(anchorProps.rel, anchorProps.target === '_blank'),
    };

    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={buttonClasses}
        {...safeAnchorProps}
      >
        <span className="ofh-button__label">{children}</span>
        {iconName ? <Icon name={iconName} responsiveSize={32} className="ofh-button__icon" /> : null}
      </a>
    );
  }

  // Render as button
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      className={buttonClasses}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      <span className="ofh-button__label">{children}</span>
      {iconName ? <Icon name={iconName} responsiveSize={32} className="ofh-button__icon" /> : null}
    </button>
  );
};

Button.displayName = 'Button';
