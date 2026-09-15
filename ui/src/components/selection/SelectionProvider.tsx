"use client";

import { Popper, type PopperProps } from "@mui/material";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface TextSelection {
  /** The trimmed selected text. */
  text: string;
  /** Bounding rect of the selection range, captured at mouseup time. */
  rect: DOMRect;
  /** Closest ancestor matching `role` that contains the selection. */
  container: HTMLElement;

  message_id: string;
}

interface SelectionContextValue {
  selection: TextSelection | null;
  anchorEl: PopperProps["anchorEl"];
  clearSelection: () => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function useSelectionContext() {
  const ctx = useContext(SelectionContext);
  if (!ctx) {
    throw new Error(
      "Selection compound components must be used within <SelectionProvider>",
    );
  }

  return ctx;
}

// --- Root ---

export interface SelectionProviderProps {
  /**
   * Only selections whose closest ancestor has `data-role` matching this
   * value are treated as interactive; everything else is ignored. Default
   * is "assistant".
   */
  role?: string;

  children: React.ReactNode;
}

export function SelectionProvider({
  role = "assistant",
  children,
}: SelectionProviderProps) {
  const [selection, setSelection] = useState<TextSelection | null>(null);

  const clearSelection = useCallback(() => setSelection(null), []);

  useEffect(() => {
    const isInsidePopper = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest("[data-selection-popper]");

    const handleMouseDown = (event: MouseEvent) => {
      // A new interaction starting elsewhere dismisses the current popper,
      // but not when it starts on the popper itself (e.g. a "quote" button
      // inside it) — otherwise the popper unmounts before its click fires.
      if (!isInsidePopper(event.target)) {
        clearSelection();
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isInsidePopper(event.target)) {
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        return;
      }

      const text = sel.toString().trim();
      if (!text) {
        return;
      }

      const range = sel.getRangeAt(0);
      const anchorNode = range.commonAncestorContainer;
      const anchorElement =
        anchorNode instanceof Element ? anchorNode : anchorNode.parentElement;
      const container = anchorElement?.closest(`[data-role="${role}"]`);

      if (!(container instanceof HTMLElement)) {
        return;
      }

      setSelection({
        text,
        rect: range.getClientRects()[0],
        container,
        message_id: container.dataset.messageId || "",
      });
    };

    // The popper anchors to a captured rect, which drifts from the text as
    // soon as the page scrolls — dismiss rather than let it float free.
    const handleScroll = () => clearSelection();

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("scroll", handleScroll, true);
    };
  }, [role, clearSelection]);

  const anchorEl = selection
    ? { getBoundingClientRect: () => selection.rect }
    : null;

  return (
    <SelectionContext.Provider value={{ selection, anchorEl, clearSelection }}>
      {children}
    </SelectionContext.Provider>
  );
}

// --- Popper ---

export interface SelectionPopperProps extends Omit<
  PopperProps,
  "open" | "anchorEl" | "children"
> {
  children: React.ReactNode;
}

export function SelectionPopper({
  children,
  sx,
  ...props
}: SelectionPopperProps) {
  const { selection, anchorEl } = useSelectionContext();

  return (
    <Popper
      {...props}
      data-selection-popper=""
      open={!!selection}
      anchorEl={anchorEl}
      placement="top-start"
      sx={{ zIndex: (theme) => theme.zIndex.tooltip, ...sx }}
    >
      {children}
    </Popper>
  );
}
