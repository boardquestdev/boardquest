import 'react';

declare module 'react' {
  interface StyleHTMLAttributes<T> extends React.HTMLAttributes<T> {
    jsx?: boolean | string;
    global?: boolean | string;
  }
}

declare module '*.css' {
  const value: string;
  export default value;
}
