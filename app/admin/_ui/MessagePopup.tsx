"use client";

import { useId, useRef, type ReactNode } from "react";
import { btn } from "./ui";

/**
 * A long message in a table cell: one line of it, and a click opens the whole
 * text in a popup. Buttons passed as `actions` close the popup when pressed.
 */
export function MessagePopup({
  heading,
  title,
  meta,
  text,
  actions,
}: {
  /** Bold line above the preview in the table. */
  heading?: ReactNode;
  title: ReactNode;
  meta: ReactNode;
  text: string;
  actions?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className="group block min-h-11 w-full cursor-pointer text-left"
      >
        {heading && <span className="line-clamp-2 font-semibold wrap-anywhere">{heading}</span>}
        <span className="line-clamp-1 break-all text-muted">{text}</span>
        <span className="text-xs font-semibold text-forest underline group-hover:text-leather">Click to view</span>
      </button>

      {/* showModal gives us Esc to close and returns focus to the button. */}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(92vw,36rem)] rounded-xl bg-white p-0 text-ink backdrop:bg-black/50"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="border-b border-line px-5 py-4">
            <h2 id={titleId} className="break-words text-lg font-semibold">
              {title}
            </h2>
            <div className="mt-1 break-words text-sm text-muted">{meta}</div>
          </div>
          <p tabIndex={0} className="min-h-0 overflow-y-auto whitespace-pre-line break-words px-5 py-4 text-base leading-relaxed">
            {text}
          </p>
          <div
            onClick={(e) => (e.target as HTMLElement).closest("button") && dialog.current?.close()}
            className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3"
          >
            {actions}
            <button type="button" autoFocus className={btn.secondary}>
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
