import React from 'react';
import { Link as RouterLink, LinkProps as RouterLinkProps } from 'react-router-dom';

export interface CustomLinkProps extends Omit<RouterLinkProps, 'to'> {
  href?: string;
  to?: string;
}

export const Link = React.forwardRef<HTMLAnchorElement, CustomLinkProps>(
  ({ href, to, children, ...props }, ref) => {
    return (
      <RouterLink ref={ref} to={to || href || '/'} {...props}>
        {children}
      </RouterLink>
    );
  }
);

Link.displayName = 'Link';
export default Link;
