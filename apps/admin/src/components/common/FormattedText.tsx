import React from "react";

export interface FormattedTextProps {
  text?: string | null;
  className?: string;
  as?: React.ElementType;
}

/**
 * Safely parses bold (**text**, <b>, <strong>), italic (*text*, <i>, <em>),
 * underline (<u>text</u>), strikethrough (~~text~~, <s>, <del>),
 * highlight (==text==, <mark>), subscript (<sub>text</sub>),
 * and superscript (<sup>text</sup>) formatting into native React elements
 * without dangerouslySetInnerHTML.
 */
export function parseFormattedText(text: string): React.ReactNode[] {
  if (!text) return [];

  const regex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*]+?\*|<b>[\s\S]+?<\/b>|<strong>[\s\S]+?<\/strong>|<i>[\s\S]+?<\/i>|<em>[\s\S]+?<\/em>|<u>[\s\S]+?<\/u>|~~[^~]+?~~|<s>[\s\S]+?<\/s>|<del>[\s\S]+?<\/del>|==[^=]+?==|<mark[\s\S]*?>[\s\S]+?<\/mark>|<sub>[\s\S]+?<\/sub>|<sup>[\s\S]+?<\/sup>)/g;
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

    if (
      (part.startsWith("<b>") && part.endsWith("</b>") && part.length > 7) ||
      (part.startsWith("<strong>") && part.endsWith("</strong>") && part.length > 17)
    ) {
      const inner = part.startsWith("<b>") ? part.slice(3, -4) : part.slice(8, -9);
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

    if (
      (part.startsWith("<i>") && part.endsWith("</i>") && part.length > 7) ||
      (part.startsWith("<em>") && part.endsWith("</em>") && part.length > 9)
    ) {
      const inner = part.startsWith("<i>") ? part.slice(3, -4) : part.slice(4, -5);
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

    if (
      (part.startsWith("<s>") && part.endsWith("</s>") && part.length > 7) ||
      (part.startsWith("<del>") && part.endsWith("</del>") && part.length > 11)
    ) {
      const inner = part.startsWith("<s>") ? part.slice(3, -4) : part.slice(5, -6);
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

    if (part.startsWith("<mark") && part.endsWith("</mark>")) {
      const innerMatch = part.match(/<mark[\s\S]*?>([\s\S]+?)<\/mark>/i);
      const inner = innerMatch ? innerMatch[1] : "";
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
