import { useState } from "react";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Eye, 
  Edit3, 
  CheckCircle2, 
  Copy, 
  Check 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { showFeedback } from "@/components/modal";
import type { ReviewCenterRepresentative } from "../types/types";

interface ReviewCenterCardProps {
  reviewCenter: ReviewCenterRepresentative;
  onView: (item: ReviewCenterRepresentative) => void;
  onEdit: (item: ReviewCenterRepresentative) => void;
  onDelete?: (item: ReviewCenterRepresentative) => void;
}

export default function ReviewCenterCard({
  reviewCenter,
  onView,
  onEdit,
}: ReviewCenterCardProps) {
  const [copied, setCopied] = useState(false);

  const getInitials = (name: string) => {
    if (!name) return "RC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(reviewCenter.email);
    setCopied(true);
    showFeedback.success("Email copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = reviewCenter.createdAt
    ? new Date(reviewCenter.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  return (
    <div className="bg-card border border-border/80 hover:border-primary/40 rounded-md p-3.5 shadow-2xs transition-colors flex flex-col justify-between group relative overflow-hidden font-sans">
      {/* Decorative Top Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/80 to-amber-500 opacity-80 group-hover:opacity-100 transition-opacity" />

      {/* Card Content Top */}
      <div className="space-y-3 pt-0.5">
        {/* Company Header & Badge */}
        <div className="flex items-start justify-between gap-2">
          <div
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            onClick={() => onView(reviewCenter)}
          >
            {/* Center Logo/Avatar */}
            <div className="size-9 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs shadow-2xs shrink-0">
              {getInitials(reviewCenter.companyName)}
            </div>
            <div className="min-w-0">
              <h3
                className="text-xs font-bold text-foreground tracking-tight truncate group-hover:text-primary transition-colors"
                title={reviewCenter.companyName}
              >
                {reviewCenter.companyName}
              </h3>
              <span className="inline-block mt-0.5 text-[9.5px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                {reviewCenter.employeeId || "RC-PARTNER"}
              </span>
            </div>
          </div>

          <Badge variant="success-light" className="gap-1 shrink-0">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            Partner
          </Badge>
        </div>

        {/* Representative Details Section */}
        <div className="pt-2.5 border-t border-border space-y-1.5 text-[11px]">
          {/* Rep Name */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground font-medium">Representative</span>
            <span
              className="font-semibold text-foreground truncate max-w-[150px]"
              title={reviewCenter.name}
            >
              {reviewCenter.name}
            </span>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between group/email">
            <span className="text-muted-foreground font-medium flex items-center gap-1">
              <Mail className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
              Email
            </span>
            <div className="flex items-center gap-1 min-w-0">
              <span
                className="font-medium text-foreground/90 truncate max-w-[125px]"
                title={reviewCenter.email}
              >
                {reviewCenter.email}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                type="button"
                onClick={handleCopyEmail}
                className="h-4 w-4 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Copy Email"
                aria-label="Copy Email"
              >
                {copied ? (
                  <Check className="size-3 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="size-3" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>

          {/* Phone */}
          {reviewCenter.phonenumber && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground font-medium flex items-center gap-1">
                <Phone className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
                Phone
              </span>
              <span className="font-medium text-foreground/90">
                {reviewCenter.phonenumber}
              </span>
            </div>
          )}

          {/* Location */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground font-medium flex items-center gap-1">
              <MapPin className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
              Location
            </span>
            <span
              className="font-medium text-foreground/90 truncate max-w-[140px]"
              title={reviewCenter.location || "Philippines"}
            >
              {reviewCenter.location || "Philippines"}
            </span>
          </div>

          {/* Joined Date */}
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-muted-foreground font-medium flex items-center gap-1">
              <Calendar className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
              Registered
            </span>
            <span className="text-muted-foreground font-normal text-[10px]">
              {formattedDate}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-border">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(reviewCenter)}
          className="h-7 text-xs font-semibold text-foreground bg-muted/40 hover:bg-accent border-border rounded-md gap-1.5 px-2.5 cursor-pointer shadow-2xs"
        >
          <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>View Details</span>
        </Button>

        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(reviewCenter)}
            className="size-7 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md cursor-pointer"
            title="Edit Details"
            aria-label="Edit review center"
          >
            <Edit3 className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
