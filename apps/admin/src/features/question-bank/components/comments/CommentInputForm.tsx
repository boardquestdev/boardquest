import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

interface CommentInputFormProps {
  onSubmit: (content: string) => Promise<void>;
  isPending?: boolean;
}

export default function CommentInputForm({
  onSubmit,
  isPending = false,
}: CommentInputFormProps) {
  const [content, setContent] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPending) return;

    try {
      await onSubmit(content.trim());
      setContent("");
    } catch {
      // Handled upstream
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Type your comment or feedback here..."
        rows={2}
        className="w-full rounded-lg text-xs resize-y min-h-[64px] bg-background border-border"
      />
      <div className="flex items-center justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={!content.trim() || isPending}
          className="font-semibold px-3.5 h-8 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isPending ? (
            <Spinner size="sm" variant="current" />
          ) : (
            <>
              <Send size={13} />
              Post Comment
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
