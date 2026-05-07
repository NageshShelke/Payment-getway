"use client";
import { forwardRef, InputHTMLAttributes } from "react";
import clsx from "clsx";

interface CardInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  rightElement?: React.ReactNode;
  touched?: boolean;
}

const CardInput = forwardRef<HTMLInputElement, CardInputProps>(
  ({ label, error, hint, rightElement, touched, className, id, ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;
    const hasError = touched && !!error;

    const describedBy = [hasError ? errorId : null, hint ? hintId : null]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="text-silver text-xs font-medium tracking-wider uppercase"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-describedby={describedBy || undefined}
            aria-invalid={hasError ? "true" : "false"}
            className={clsx(
              "w-full bg-graphite border rounded-lg px-4 py-3 text-snow font-mono text-sm",
              "placeholder:text-muted focus:outline-none transition-all duration-200",
              "focus:ring-1 focus:ring-gold/50",
              hasError
                ? "border-crimson/60 focus:border-crimson focus:ring-crimson/30"
                : "border-muted/60 focus:border-gold/60",
              rightElement ? "pr-12" : "",
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
          )}
        </div>
        {hint && !hasError && (
          <p id={hintId} className="text-dim text-xs">
            {hint}
          </p>
        )}
        {hasError && (
          <p
            id={errorId}
            role="alert"
            className="text-crimson text-xs flex items-center gap-1"
          >
            <span aria-hidden="true">⚠</span>
            {error}
          </p>
        )}
      </div>
    );
  }
);

CardInput.displayName = "CardInput";
export default CardInput;
