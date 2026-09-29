import { StreamingIcon } from "@mui-verse/ui/components/icons";
import { cn } from "@mui-verse/ui/utils/cn";
import { Typography } from "@mui/material";
import { FileTextIcon, MessageCircleMoreIcon } from "lucide-react";
import { Streamdown } from "streamdown";
import {
  AnnotationSourcesGroup,
  SearchAnnotation,
  useAnnotationListView,
} from "./Annotation";
import {
  BubbleActions,
  BubbleBranchAction,
  BubbleCopyAction,
} from "./BubbleAction";
import { BubbleContextProvider, useBubble } from "./BubbleContext";
import { useChatSession } from "./ChatSessionContext";
import { Message, onBubbleAction } from "./types";
import { useTranslations } from "next-intl";

function Markdown({ children }: { children: string }) {
  return (
    <Streamdown
      linkSafety={{ enabled: false }}
      allowedTags={{
        // some tags such as `id`, `name` are builtin, and a prefix will be
        // added, ex: `data-content-id`.
        annotation: ["site_name", "url", "title"],
      }}
      components={{
        h1: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="h4"
            component={"h1"}
            data-markdown="h1"
          >
            {children}
          </Typography>
        ),
        h2: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="h5"
            component={"h2"}
            data-markdown="h2"
          >
            {children}
          </Typography>
        ),
        h3: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="h6"
            component={"h3"}
            data-markdown="h3"
          >
            {children}
          </Typography>
        ),
        h4: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="subtitle1"
            component={"h4"}
            data-markdown="h4"
          >
            {children}
          </Typography>
        ),
        h5: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="subtitle2"
            component={"h5"}
            data-markdown="h5"
          >
            {children}
          </Typography>
        ),
        p: ({ children, ...props }) => (
          <Typography
            {...props}
            variant="body1"
            component={"p"}
            data-markdown="p"
          >
            {children}
          </Typography>
        ),
        annotation: ({ site_name, url, title }) => {
          return (
            <SearchAnnotation
              site_name={site_name as string}
              title={title as string}
              url={url as string}
            />
          );
        },
      }}
    >
      {children}
    </Streamdown>
  );
}

function UserAnnotations() {
  const t = useTranslations();
  const { annotations } = useBubble();
  const { setAnnotations } = useAnnotationListView();
  const { viewMode } = useChatSession();

  if (!annotations || annotations.length === 0) {
    return null;
  }

  let selections_total = 0,
    files_total = 0;
  for (const a of annotations) {
    if (a.type === "selection") {
      selections_total += 1;
    }

    if (a.type === "file" || a.type === "image") {
      files_total += 1;
    }
  }

  const viewAnnotations = () => {
    if (viewMode === "readonly") {
      return;
    }

    setAnnotations("attachments", annotations);
  };

  return (
    <div
      className="hover:bg-action-hover mb-1.5 flex w-fit cursor-pointer items-center gap-1.5 rounded-[14px] px-2.5 py-2 shadow-(--mui-shadow-border)"
      onClick={viewAnnotations}
    >
      {selections_total > 0 && (
        <div className="flex items-center gap-1.5">
          <MessageCircleMoreIcon className="h-4.5 w-4.5" />
          <span className="text-sm">
            {selections_total}{" "}
            {selections_total === 1
              ? t("annotation.selection.unit")
              : t("annotation.selection.units")}
          </span>
        </div>
      )}

      {files_total > 0 && (
        <div className="flex items-center gap-1.5">
          <FileTextIcon className="h-4.5 w-4.5" />
          <span className="text-sm">
            {files_total}{" "}
            {files_total === 1
              ? t("annotation.file.unit")
              : t("annotation.file.units")}
          </span>
        </div>
      )}
    </div>
  );
}

function BubbleUser({ className }: { className?: string }) {
  const { content, message_id } = useBubble();

  return (
    <div className="group flex w-full flex-col gap-1 pb-1">
      <div className="flex flex-col items-end">
        <UserAnnotations />
        <div
          data-role="user"
          data-message-id={message_id}
          className={cn(
            "bg-action-hover flex max-w-[85%] rounded-[22px] px-3.5 py-2.5 text-base",
            className,
          )}
        >
          {content}
        </div>
      </div>
      <BubbleActions role="user">
        <BubbleCopyAction />
      </BubbleActions>
    </div>
  );
}

function BubbleAssistantError() {
  const { renderAssistantError } = useChatSession();
  return renderAssistantError ? renderAssistantError() : null;
}

function BubbleAssistant({ className }: { className?: string }) {
  const { content, annotations, interrupted, hasError, message_id } =
    useBubble();

  return (
    <div
      data-role="assistant"
      data-message-id={message_id}
      className={cn(
        "flex w-full flex-col justify-start gap-2 pb-2.5",
        className,
      )}
    >
      {hasError ? (
        <BubbleAssistantError />
      ) : (
        <>
          <Markdown>{content}</Markdown>
          <BubbleActions role="assistant">
            <BubbleCopyAction />
            <BubbleBranchAction />
            <AnnotationSourcesGroup
              annotations={annotations}
              className="ml-2.5"
            />
          </BubbleActions>
          {interrupted && (
            <p className="text-text-secondary text-sm">
              This message has been stopped.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export function Bubble({
  message,
  className,
  onBubbleAction,
}: {
  message: Message;
  className?: string;
  onBubbleAction?: onBubbleAction;
}) {
  switch (message.role) {
    case "user":
      return (
        <BubbleContextProvider
          message={message}
          onBubbleAction={onBubbleAction}
        >
          <BubbleUser className={className} />
        </BubbleContextProvider>
      );
    case "assistant":
      return (
        <BubbleContextProvider
          message={message}
          onBubbleAction={onBubbleAction}
        >
          <BubbleAssistant className={className} />
        </BubbleContextProvider>
      );
    default:
      return null;
  }
}

export function BubbleStreaming({
  className,
  ref,
}: {
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const { streamingMessage, pending } = useChatSession();

  return (
    <div
      ref={ref}
      data-role="assistant"
      // Use `pb-10` rather than `mb-10`, as the component might be rendered
      // in a relative container.
      className={cn(
        "flex min-h-0 w-full flex-col justify-start gap-5 pb-10",
        className,
      )}
    >
      {streamingMessage?.content && (
        <Markdown>{streamingMessage.content}</Markdown>
      )}
      {pending && <StreamingIcon />}
    </div>
  );
}
