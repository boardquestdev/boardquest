import React from "react";

export interface FormattedTextProps {
  text?: string | null;
  className?: string;
  as?: React.ElementType;
}

/**
 * Safely parses bold (**text**), italic (*text*), underline (<u>text</u>),
 * strikethrough (~~text~~), highlight (==text==), subscript (<sub>text</sub>),
 * and superscript (<sup>text</sup>) markdown formatting into native React elements
 * without dangerouslySetInnerHTML.
 */
export function parseFormattedText(text: string): React.ReactNode[] {
  if (!text) return [];

  const regex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*]+?\*|<u>[\s\S]+?<\/u>|~~[^~]+?~~|==[^=]+?==|<sub>[\s\S]+?<\/sub>|<sup>[\s\S]+?<\/sup>)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("***") && part.endsWith("***") && part.length > 6) {
      const inner = part.slice(3, -3);
      return (
        <strong key={index} className="font-bold">
          <em className="italic">{inner}</em>
        </strong>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="font-bold text-foreground">
          {inner}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      const inner = part.slice(1, -1);
      return (
        <em key={index} className="italic text-foreground">
          {inner}
        </em>
      );
    }

    if (part.startsWith("<u>") && part.endsWith("</u>") && part.length > 7) {
      const inner = part.slice(3, -4);
      return (
        <u key={index} className="underline underline-offset-2">
          {inner}
        </u>
      );
    }

    if (part.startsWith("~~") && part.endsWith("~~") && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <del key={index} className="line-through text-muted-foreground">
          {inner}
        </del>
      );
    }

    if (part.startsWith("==") && part.endsWith("==") && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <mark
          key={index}
          className="bg-amber-400/25 dark:bg-amber-500/30 text-foreground px-1 py-0.5 rounded font-medium"
        >
          {inner}
        </mark>
      );
    }

    if (part.startsWith("<sub>") && part.endsWith("</sub>") && part.length > 11) {
      const inner = part.slice(5, -6);
      return (
        <sub key={index} className="text-[0.75em] font-semibold leading-none align-sub">
          {inner}
        </sub>
      );
    }

    if (part.startsWith("<sup>") && part.endsWith("</sup>") && part.length > 11) {
      const inner = part.slice(5, -6);
      return (
        <sup key={index} className="text-[0.75em] font-semibold leading-none align-super">
          {inner}
        </sup>
      );
    }

    // Regular plain text
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function FormattedText({
  text,
  className = "",
  as: Component = "span",
}: FormattedTextProps) {
  if (!text) return null;
  return <Component className={className}>{parseFormattedText(text)}</Component>;
}

export default FormattedText;
