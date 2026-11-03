import * as React from "react";
import * as LucideIcons from "lucide-react";

export type LucideIconName = keyof typeof LucideIcons;

export interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

export function DynamicIcon({ name, className, size }: DynamicIconProps) {
  const IconComponent = LucideIcons[name as LucideIconName] as
    | React.ElementType
    | undefined;
  if (!IconComponent) return null;
  return <IconComponent className={className} size={size} />;
}

export default DynamicIcon;

