import {
  ClipboardButton,
  IconGhostButton,
} from "@mui-verse/ui/components/buttons";
import { copyToClipboard } from "@mui-verse/ui/utils/clipboard";
import { cn } from "@mui-verse/ui/utils/cn";
import { Tooltip } from "@mui/material";
import { SplitIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useBubble } from "./BubbleContext";
import { useChatSession } from "./ChatSessionContext";
import { MessageRole } from "./types";

export function BubbleCopyAction() {
  const { content } = useBubble();

  const handleCopy = async () => {
    await copyToClipboard(content);
  };

  return (
    <ClipboardButton
      variant="ghost"
      className="hover:bg-action-hover h-8 w-8"
      onClick={handleCopy}
    />
  );
}

export function BubbleBranchAction() {
  const t = useTranslations();
  const { onBubbleAction, ...message } = useBubble();
  const { viewMode } = useChatSession();

  if (viewMode === "readonly") {
    return null;
  }

  return (
    <Tooltip title={t("chat.bubble.branch")}>
      <IconGhostButton
        onClick={() => onBubbleAction?.(message, "branch")}
        className="hover:bg-action-hover h-8 w-8"
      >
        <SplitIcon className="h-4.5 w-4.5 rotate-90" strokeWidth={1.2} />
      </IconGhostButton>
    </Tooltip>
  );
}

export function BubbleActions({
  role,
  children,
  className,
}: {
  role: MessageRole;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center",
        {
          "justify-end opacity-0 group-hover:opacity-100": role === "user",
          "justify-start": role === "assistant",
        },
        className,
      )}
      data-role={role}
    >
      {children}
    </div>
  );
}
