import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, type LucideIcon } from "lucide-react";
import { IconTile } from "@/components/reui/icon-tile";
import { Badge } from "@/components/reui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { showFeedback } from "@/components/modal";

type ThemeMode = "light" | "dark" | "system";

interface ThemeOption {
  id: ThemeMode;
  shortLabel: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "light",
    shortLabel: "Light",
    label: "Light Mode",
    description: "Clean, bright day aesthetic.",
    icon: Sun,
  },
  {
    id: "dark",
    shortLabel: "Dark",
    label: "Dark Mode",
    description: "Sleek, low-light night aesthetic.",
    icon: Moon,
  },
  {
    id: "system",
    shortLabel: "System",
    label: "System Default",
    description: "Sync with OS theme settings.",
    icon: Monitor,
  },
];

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme();

  const activeTheme: ThemeMode =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system";

  const activeOption =
    THEME_OPTIONS.find((opt) => opt.id === activeTheme) ?? THEME_OPTIONS[2];
  const ActiveIcon = activeOption.icon;

  const handleThemeChange = (nextTheme: string) => {
    if (
      nextTheme !== "light" &&
      nextTheme !== "dark" &&
      nextTheme !== "system"
    ) {
      return;
    }

    setTheme(nextTheme);
    const selected = THEME_OPTIONS.find((opt) => opt.id === nextTheme);
    if (selected) {
      showFeedback.success(`Theme set to ${selected.label}`);
    }
  };

  return (
    <section
      id="theme"
      aria-labelledby="appearance-heading"
      className="flex flex-col gap-4 scroll-mt-20 font-sans"
    >
      <div className="flex flex-col gap-1 min-w-0">
        <h2
          id="appearance-heading"
          className="text-sm font-semibold tracking-tight text-foreground"
        >
          Appearance
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Customize how the admin portal renders across your sessions.
        </p>
      </div>

      <div className="flex flex-col min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-1">
          <div className="flex items-start gap-3 min-w-0">
            <IconTile variant="outline" size="sm" aria-hidden="true">
              <ActiveIcon />
            </IconTile>

            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  Interface theme
                </span>
                <Badge variant="outline">{activeOption.label}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {activeOption.description}
              </p>
            </div>
          </div>

          <ToggleGroup
            type="single"
            value={activeTheme}
            onValueChange={handleThemeChange}
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Interface theme"
            className="shrink-0 self-start sm:self-center"
          >
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <ToggleGroupItem
                  key={opt.id}
                  value={opt.id}
                  aria-label={opt.label}
                  className="gap-1.5 cursor-pointer"
                >
                  <Icon aria-hidden="true" />
                  <span>{opt.shortLabel}</span>
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </div>
      </div>
    </section>
  );
}
