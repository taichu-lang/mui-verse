"use client";

import { IconGhostButton } from "@mui-verse/ui/components/buttons";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@mui-verse/ui/components/navigation";
import { cn } from "@mui-verse/ui/utils/cn";
import { Button, Divider, InputBase, Tooltip } from "@mui/material";
import {
  ArrowUpIcon,
  MessageCircleMoreIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import React, { useImperativeHandle, useRef, useState } from "react";
import { useChatSession } from "./ChatSessionContext";
import {
  Annotation,
  AnnotationFilePayload,
  AnnotationSelectionPayload,
} from "./types";
import { useTranslations } from "next-intl";

type SendMessageFunc = (
  text: string,
  controller: AbortController,
) => Promise<void>;

export interface SenderHandler {
  resend: (text: string) => Promise<void>;
}

export type AnnotationOperator = "retry" | "delete";
type AnnotationAction = (
  annotation: Annotation,
  operator: AnnotationOperator,
) => void;

export function Sender({
  minRows = 3,
  maxRows,
  children,
  onSend,
  className,
  inputClassName,
  placeholder,
  available = true,
  onAnnotationAction,
  ref,
}: {
  minRows?: number;
  maxRows?: number;
  children?: React.ReactNode;
  onSend: SendMessageFunc;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  available?: boolean; // Enable user to customize, e.g.: based on quota balance.
  onAnnotationAction: AnnotationAction;
  ref?: React.Ref<SenderHandler>;
}) {
  const { pending, stopStreaming, streaming, annotations } = useChatSession();
  const [text, setText] = useState<string>("");
  const abortCtrlRef = useRef<AbortController>(null);
  const uncompletedAnnotation =
    annotations.filter((a) => {
      if (a.type === "file" || a.type === "image") {
        const payload = a.payload as AnnotationFilePayload;
        return payload.status !== "uploaded";
      }

      return false;
    }).length > 0;
  const disabled = !available || !text || pending || uncompletedAnnotation;

  const handleSend = async () => {
    if (disabled) {
      return;
    }

    const controller = new AbortController();
    abortCtrlRef.current = controller;

    setText("");
    await onSend(text, abortCtrlRef.current);
  };

  const handleResend = async (text: string) => {
    const controller = new AbortController();
    abortCtrlRef.current = controller;
    await onSend(text, abortCtrlRef.current);
  };

  const handleAbort = () => {
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort();
      stopStreaming("interrupted");
    }
  };

  const bindKey = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // e.shiftKey returns whether the shift key is pressed.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      await handleSend();
    }
  };

  useImperativeHandle(ref, () => ({
    resend: handleResend,
  }));

  return (
    <div className={cn("bg-action-hover flex flex-col rounded-3xl", className)}>
      <AnnotationsView onAction={onAnnotationAction} />
      <div
        className={cn(
          "flex w-full flex-col overflow-y-auto rounded-3xl bg-white",
          className,
        )}
      >
        <div className="px-6 py-4">
          <InputBase
            multiline
            minRows={minRows}
            maxRows={maxRows}
            placeholder={placeholder}
            fullWidth
            className={cn(inputClassName)}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={bindKey}
            sx={{
              padding: 0,
            }}
          />
        </div>
        <div className="mb-3.5 flex items-center pr-3.5 pl-6">
          <div className="flex flex-1 gap-6.5">{children}</div>
          {streaming ? (
            <Button
              className="h-8 w-8 min-w-0 rounded-full p-0"
              onClick={handleAbort}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="1.77734"
                  y="1.77783"
                  width="12.4444"
                  height="12.4444"
                  rx="2"
                  fill="white"
                />
              </svg>
            </Button>
          ) : (
            <Button
              className="h-8 w-8 min-w-0 rounded-lg p-0"
              onClick={handleSend}
              disabled={disabled}
              sx={{
                "&.Mui-disabled": {
                  bgcolor: "primary.200",
                  color: "white",
                },
              }}
            >
              <ArrowUpIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function SelectionView({ selections }: { selections: Annotation[] }) {
  const t = useTranslations();
  const { removeAnnotation } = useChatSession();

  if (selections.length === 0) {
    return null;
  }

  const removeAllSelections = () => {
    selections.forEach((a) => removeAnnotation(a));
  };

  return (
    <Popover side="top" align="start">
      <PopoverTrigger>
        <div className="group relative flex w-fit items-center gap-1.5 rounded-[14px] bg-white px-2.5 py-2">
          <MessageCircleMoreIcon className="h-4.5 w-4.5 min-w-0 shrink-0" />
          <p className="truncate text-sm">
            {selections.length}{" "}
            {selections.length === 1
              ? t("annotation.selection.unit")
              : t("annotation.selection.units")}
          </p>
          <div className="z-navbar absolute -top-1.5 -right-1.5 hidden group-hover:block">
            <IconGhostButton
              className="h-4.5 w-4.5 bg-gray-950"
              onClick={removeAllSelections}
            >
              <XIcon className="h-3 w-3 text-white" />
            </IconGhostButton>
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        sx={{ marginTop: "-6px", borderRadius: "14px", maxHeight: "400px" }}
      >
        <div className="flex flex-col gap-3 px-5 py-3">
          {selections.map((a, idx) => (
            <React.Fragment key={a.key}>
              <div className="group relative flex max-w-86 min-w-30 flex-col gap-1 text-start">
                <IconGhostButton
                  className="absolute top-0 right-0 opacity-0 group-hover:opacity-100"
                  onClick={() => removeAnnotation(a)}
                >
                  <XIcon
                    className="h-4.5 w-4.5 min-w-0 shrink-0"
                    strokeWidth={1.2}
                  />
                </IconGhostButton>
                <p className="text-text-secondary text-xs">
                  {idx + 1}
                  {". "}
                  {t("annotation.selection.selectedText")}
                </p>
                <p className="text-sm">
                  {(a.payload as AnnotationSelectionPayload).content}
                </p>
              </div>
              {idx !== selections.length - 1 && <Divider flexItem />}
            </React.Fragment>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AnnotationImageView({
  annotation,
  onAction,
}: {
  annotation: Annotation;
  onAction: AnnotationAction;
}) {
  const payload = annotation.payload as AnnotationFilePayload;
  const canDelete = payload.status === "error" || payload.status === "uploaded";

  return (
    <div className="group relative h-14 w-14 shrink-0 rounded-[20px] shadow-(--mui-shadow-border)">
      <div className="relative h-full w-full overflow-hidden rounded-[20px]">
        <Image
          src={payload.url}
          alt={payload.name}
          height={56}
          width={56}
          className="h-14 w-14 object-cover"
        />
        {payload.status === "uploading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#84848480]">
            <span className="border-divider h-6 w-6 animate-spin rounded-full border-2 border-t-white" />
          </div>
        )}
        {payload.status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#84848480]">
            <IconGhostButton onClick={() => onAction(annotation, "retry")}>
              <RotateCcwIcon className="h-6 w-6 text-white" />
            </IconGhostButton>
          </div>
        )}
      </div>
      {canDelete && (
        <div className="z-navbar absolute -top-1 -right-1 hidden group-hover:block">
          <IconGhostButton
            className="h-4.5 w-4.5 bg-gray-950"
            onClick={() => onAction(annotation, "delete")}
          >
            <XIcon className="h-3 w-3 text-white" />
          </IconGhostButton>
        </div>
      )}
    </div>
  );
}

function AnnotationFileView({
  annotation,
  onAction,
}: {
  annotation: Annotation;
  onAction: AnnotationAction;
}) {
  const payload = annotation.payload as AnnotationFilePayload;
  const canDelete = payload.status === "error" || payload.status === "uploaded";

  return (
    <Tooltip title={payload.name}>
      <div className="group relative shrink-0">
        <div className="relative flex items-center gap-1.5 overflow-hidden rounded-[14px] bg-white px-2.5 py-2">
          <p className="max-w-32.5 truncate text-sm">{payload.name}</p>
          {payload.status === "uploading" && (
            <span className="border-action-hover border-t-divider h-4.5 w-4.5 animate-spin rounded-full border-2" />
          )}
          {payload.status === "error" && (
            <div className="absolute inset-0 flex items-center bg-[#84848480]">
              <IconGhostButton onClick={() => onAction(annotation, "retry")}>
                <RotateCcwIcon className="mx-auto h-4.5 w-4.5 text-white" />
              </IconGhostButton>
            </div>
          )}
        </div>
        {canDelete && (
          <div className="z-navbar absolute -top-1.5 -right-1.5 hidden group-hover:block">
            <IconGhostButton
              className="h-4.5 w-4.5 bg-gray-950"
              onClick={() => onAction(annotation, "delete")}
            >
              <XIcon className="h-3 w-3 text-white" />
            </IconGhostButton>
          </div>
        )}
      </div>
    </Tooltip>
  );
}

function AnnotationsView({ onAction }: { onAction: AnnotationAction }) {
  const { annotations } = useChatSession();

  if (annotations.length === 0) {
    return null;
  }

  const selections = annotations.filter((a) => a.type === "selection");

  return (
    <div className="flex items-center gap-2.5 px-6 py-4">
      <SelectionView selections={selections} />
      {annotations.map((a) => {
        switch (a.type) {
          case "image":
            return (
              <AnnotationImageView
                annotation={a}
                key={a.key}
                onAction={onAction}
              />
            );

          case "file":
            return (
              <AnnotationFileView
                annotation={a}
                key={a.key}
                onAction={onAction}
              />
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
