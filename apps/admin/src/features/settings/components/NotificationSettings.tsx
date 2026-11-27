import { useState } from "react";
import {
  Bell,
  ShieldCheck,
  Globe,
  Send,
  Loader2,
  Mail,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import { IconTile } from "@/components/reui/icon-tile";
import { Badge } from "@/components/reui/badge";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { showFeedback } from "@/components/modal";
import { useProfileMutations } from "../api/useProfileMutations";

type PreferenceKey = "emailNotifications" | "securityAlerts" | "weeklyDigest";

interface NotificationPreferencesState {
  emailNotifications?: boolean;
  securityAlerts?: boolean;
  weeklyDigest?: boolean;
}

interface SettingsUser {
  id?: string;
  email?: string;
  notificationPreferences?: NotificationPreferencesState;
}

interface NotificationPreferenceConfig {
  key: PreferenceKey;
  id: string;
  label: string;
  description: string;
  activeLabel: string;
  defaultValue: boolean;
  icon: LucideIcon;
  enabledMessage: string;
  disabledMessage: string;
  errorMessage: string;
  hasDigestAction?: boolean;
}

interface InlineErrorState {
  message: string;
  retry: () => void;
}

const PREFERENCE_ITEMS: NotificationPreferenceConfig[] = [
  {
    key: "emailNotifications",
    id: "pref-email-notifications",
    label: "Email Notifications",
    description:
      "Alerts for question approvals, revisions, and review comments.",
    activeLabel: "Active",
    defaultValue: true,
    icon: Bell,
    enabledMessage:
      "Email notifications enabled for question approvals & alerts.",
    disabledMessage: "Email notifications disabled.",
    errorMessage: "Could not save your email notification preference.",
  },
  {
    key: "securityAlerts",
    id: "pref-security-alerts",
    label: "Security & Login Alerts",
    description:
      "Security emails when your account is accessed from new sessions.",
    activeLabel: "Active",
    defaultValue: true,
    icon: ShieldCheck,
    enabledMessage: "Security & login alerts enabled.",
    disabledMessage: "Security & login alerts disabled.",
    errorMessage: "Could not save your security alert preference.",
  },
  {
    key: "weeklyDigest",
    id: "pref-weekly-digest",
    label: "Weekly Performance Digest",
    description:
      "Summary email of faculty question authoring and student review activity.",
    activeLabel: "Subscribed",
    defaultValue: false,
    icon: Globe,
    enabledMessage: "Weekly performance digest enabled.",
    disabledMessage: "Weekly performance digest disabled.",
    errorMessage: "Could not save your weekly digest preference.",
    hasDigestAction: true,
  },
];

export default function NotificationSettings() {
  const {
    user,
    updateNotificationPreferences,
    sendTestDigest,
    isUpdatingPreferences,
    isSendingTestDigest,
  } = useProfileMutations();

  const settingsUser = user as SettingsUser | undefined;
  const userPrefs = settingsUser?.notificationPreferences;
  const recipientEmail = settingsUser?.email;
  const isLoadingProfile = !settingsUser?.id && !recipientEmail;

  const [optimisticPrefs, setOptimisticPrefs] = useState<
    Partial<Record<PreferenceKey, boolean>>
  >({});
  const [errorState, setErrorState] = useState<InlineErrorState | null>(null);

  const getPreferenceValue = (item: NotificationPreferenceConfig): boolean => {
    const optimistic = optimisticPrefs[item.key];
    if (optimistic !== undefined) {
      return optimistic;
    }
    const saved = userPrefs?.[item.key];
    return saved !== undefined ? Boolean(saved) : item.defaultValue;
  };

  const handleTogglePreference = async (
    item: NotificationPreferenceConfig,
    checked: boolean,
  ) => {
    setErrorState(null);
    setOptimisticPrefs((prev) => ({ ...prev, [item.key]: checked }));

    const success = await updateNotificationPreferences({
      [item.key]: checked,
    });

    setOptimisticPrefs((prev) => {
      const next = { ...prev };
      delete next[item.key];
      return next;
    });

    if (success) {
      showFeedback.success(
        checked ? item.enabledMessage : item.disabledMessage,
      );
    } else {
      setErrorState({
        message: item.errorMessage,
        retry: () => void handleTogglePreference(item, checked),
      });
    }
  };

  const handleSendTestDigest = async () => {
    setErrorState(null);
    const success = await sendTestDigest();
    if (!success) {
      setErrorState({
        message: "Failed to dispatch the test weekly digest email.",
        retry: () => void handleSendTestDigest(),
      });
    }
  };

  return (
    <section
      id="notifications"
      aria-labelledby="notifications-heading"
      className="flex flex-col gap-4 scroll-mt-20 font-sans"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between min-w-0">
        <div className="flex flex-col gap-1 min-w-0">
          <h2
            id="notifications-heading"
            className="text-sm font-semibold tracking-tight text-foreground"
          >
            Notifications
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Control how email alerts, security notices, and digests are
            delivered.
          </p>
        </div>

        {recipientEmail && (
          <Badge
            variant="outline"
            radius="full"
            className="w-fit max-w-full shrink-0"
          >
            <Mail aria-hidden="true" />
            <span className="truncate max-w-[200px]">{recipientEmail}</span>
          </Badge>
        )}
      </div>

      <div className="flex flex-col gap-6 min-w-0">
        {errorState && (
          <Alert variant="destructive" role="alert">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Preference update failed</AlertTitle>
            <AlertDescription>{errorState.message}</AlertDescription>
            <AlertAction>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={errorState.retry}
                className="cursor-pointer"
              >
                Retry
              </Button>
            </AlertAction>
          </Alert>
        )}

        {!isLoadingProfile && !recipientEmail && (
          <Alert role="status">
            <Mail aria-hidden="true" />
            <AlertTitle>No delivery email configured</AlertTitle>
            <AlertDescription>
              Add an email address in profile settings to receive notifications
              and weekly digests.
            </AlertDescription>
          </Alert>
        )}

        {isLoadingProfile ? (
          <div
            className="flex flex-col gap-6"
            role="status"
            aria-label="Loading notification preferences"
          >
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Skeleton className="size-8 shrink-0" />
                  <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3.5 w-72 max-w-full" />
                  </div>
                </div>
                <Skeleton className="h-4 w-7 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {PREFERENCE_ITEMS.map((item) => {
              const Icon = item.icon;
              const isChecked = getPreferenceValue(item);

              return (
                <div key={item.id} className="flex flex-col gap-3">
                  <label
                    htmlFor={item.id}
                    className="flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <IconTile variant="outline" size="sm" aria-hidden="true">
                        <Icon />
                      </IconTile>

                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {item.label}
                          </span>
                          <Badge
                            variant={isChecked ? "success-light" : "outline"}
                          >
                            {isChecked ? item.activeLabel : "Off"}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      </div>
                    </div>

                    <Switch
                      id={item.id}
                      checked={isChecked}
                      disabled={isUpdatingPreferences}
                      onCheckedChange={(checked) =>
                        void handleTogglePreference(item, checked)
                      }
                      size="sm"
                      className="shrink-0"
                    />
                  </label>

                  {item.hasDigestAction && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pl-11">
                      <span className="text-xs text-muted-foreground">
                        Sent automatically every Monday morning.
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        id="btn-send-test-digest"
                        onClick={handleSendTestDigest}
                        disabled={isSendingTestDigest || !recipientEmail}
                        className="cursor-pointer"
                      >
                        {isSendingTestDigest ? (
                          <Loader2 className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Send aria-hidden="true" />
                        )}
                        <span>
                          {isSendingTestDigest
                            ? "Sending..."
                            : "Send Test Digest"}
                        </span>
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
