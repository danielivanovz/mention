import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  type VirtualElement,
} from "@floating-ui/react-dom";
import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import type { MentionPopoverProps } from "../types.ts";
import { useMentionInternal } from "./context.ts";

export function Popover({
  anchorRef,
  placement = "bottom-start",
  matchAnchorWidth = false,
  container,
  maxHeight = 280,
  style,
  children,
  ...props
}: MentionPopoverProps) {
  const ctx = useMentionInternal();
  const editor = ctx.editor;
  const caretReference = useMemo(
    () =>
      editor
        ? {
            contextElement: editor.element,
            getBoundingClientRect: () =>
              editor.getCaretRect() ?? editor.element.getBoundingClientRect(),
          }
        : null,
    [editor],
  );
  const { refs, floatingStyles, update } = useFloating<VirtualElement>({
    open: ctx.open,
    placement,
    strategy: "absolute",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip(),
      shift({ padding: 8 }),
      size(
        {
          padding: 8,
          apply({ availableHeight, availableWidth, rects, elements }) {
            elements.floating.style.maxHeight = `${Math.max(0, Math.min(maxHeight, availableHeight))}px`;
            if (matchAnchorWidth) {
              elements.floating.style.setProperty(
                "--mention-anchor-width",
                `${Math.max(0, Math.min(rects.reference.width, availableWidth))}px`,
              );
            }
          },
        },
        [maxHeight, matchAnchorWidth],
      ),
    ],
  });
  // Read refs after commit, including when the consumer replaces its anchor.
  useEffect(() => {
    const reference = anchorRef?.current ?? caretReference;
    if (refs.reference.current !== reference) refs.setReference(reference);
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new snapshot can move the caret without changing the query or resizing the host.
  useEffect(() => {
    if (ctx.open) void update();
  }, [ctx.open, ctx.snapshot, update]);
  if (!ctx.open || !editor) return null;
  const popover = (
    <div
      {...props}
      {...ctx.getPopoverProps()}
      {...(ctx.unstyled ? {} : { "data-mention-popover": "" })}
      ref={refs.setFloating}
      style={{
        ...style,
        ...floatingStyles,
        ...(matchAnchorWidth
          ? {
              width: "var(--mention-anchor-width)",
              minWidth: 0,
              boxSizing: "border-box",
            }
          : {}),
      }}
    >
      {children}
    </div>
  );
  return container === null
    ? popover
    : createPortal(popover, container ?? editor.element.ownerDocument.body);
}
