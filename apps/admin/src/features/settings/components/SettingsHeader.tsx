import { Settings as SettingsIcon } from "lucide-react";

export default function SettingsHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <SettingsIcon className="size-5 text-primary" aria-hidden="true" />
          Settings
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage appearance and notification preferences for your workspace.
        </p>
      </div>
    </div>
  );
}
