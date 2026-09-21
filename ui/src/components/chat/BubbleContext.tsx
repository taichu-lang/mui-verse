import { createContext, useContext } from "react";
import { Message, onBubbleAction } from "./types";

interface BubbleContextValue extends Message {
  onBubbleAction?: onBubbleAction;
}

const BubbleContext = createContext<BubbleContextValue | null>(null);

export function useBubble() {
  const ctx = useContext(BubbleContext);
  if (!ctx) {
    throw new Error("useBubble must be used within a BubbleContextProvider");
  }

  return ctx;
}

// Use BubbleContextProvider to share message and onBubbleAction between
// Bubble and BubbleActions.
export function BubbleContextProvider({
  message,
  onBubbleAction,
  children,
}: {
  message: Message;
  onBubbleAction?: onBubbleAction;
  children: React.ReactNode;
}) {
  return (
    <BubbleContext.Provider value={{ ...message, onBubbleAction }}>
      {children}
    </BubbleContext.Provider>
  );
}
