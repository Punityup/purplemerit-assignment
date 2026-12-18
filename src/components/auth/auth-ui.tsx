import Image from "next/image";
import type { ButtonHTMLAttributes, FormEvent, FormHTMLAttributes, InputHTMLAttributes, KeyboardEvent, ReactNode } from "react";

interface AuthPanelProps {
  children: ReactNode;
  className?: string;
  /** Set while a dialog covers the panel, so focus and clicks cannot reach it. */
  inert?: boolean;
}

export function AuthPanel({ children, className = "", inert }: AuthPanelProps) {
  return (
    <section
      aria-label="Creators.app account"
      inert={inert}
      className={`auth-card auth-panel w-full ${className}`.trim()}
    >
      {children}
    </section>
  );
}

/** Controls that already handle Enter themselves. */
const INTERACTIVE_SELECTOR = "a[href], button, input, select, textarea, [contenteditable='true']";

interface AuthFormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** The step's primary action, run by its submit button. */
  onSubmit: () => void;
  children: ReactNode;
}

/**
 * Wraps a step so Enter runs its primary action. In a field, Enter submits through the form's submit button, and
 * does nothing while that button is disabled, as browsers do. Enter on non-interactive content, such as the heading
 * that is focused when a step opens, is forwarded to the same button. The form shows its own errors, so browser
 * validation bubbles are turned off.
 */
export function AuthForm({ onSubmit, children, className = "auth-screen", onKeyDown, ...props }: AuthFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || event.nativeEvent.isComposing) return;
    if (!(event.target instanceof Element) || event.target.closest(INTERACTIVE_SELECTOR)) return;
    const submitter = event.currentTarget.querySelector<HTMLButtonElement>("button[type='submit']");
    if (!submitter || submitter.disabled) return;
    event.preventDefault();
    event.currentTarget.requestSubmit(submitter);
  }

  return (
    <form noValidate onSubmit={handleSubmit} onKeyDown={handleKeyDown} className={className} {...props}>
      {children}
    </form>
  );
}

interface AuthTitleProps {
  title: string;
  description?: string;
}

export function AuthTitle({ title, description }: AuthTitleProps) {
  return (
    <div className="auth-title-block">
      {/* Figma "Heading Group": Subheading 18/28 medium, then Body 16/24 secondary, 4px apart. */}
      <h1 data-auth-heading tabIndex={-1} className="text-lg font-medium leading-7 text-[#353241]">{title}</h1>
      {description ? (
        <p className="mt-1 text-base leading-6 text-[#5F5F69]">{description}</p>
      ) : null}
    </div>
  );
}

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, className = "", ...props }: PrimaryButtonProps) {
  return (
    <button
      className={`auth-primary-button h-12 w-full rounded-lg px-6 py-2 text-base font-semibold leading-6 transition-colors disabled:cursor-not-allowed ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Rendered under the error inside the same group, e.g. username suggestions. */
  children?: ReactNode;
}

/** Labelled Figma "Textfield" as used on profile completion (3f): 13px label, 6px above the input. */
export function TextField({ label, error, children, id, className = "", ...props }: TextFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="auth-text-field">
      <label htmlFor={fieldId} className="auth-text-label">{label}</label>
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`auth-input auth-figma-input ${className}`.trim()}
        {...props}
      />
      {errorId ? <FieldError id={errorId}>{error}</FieldError> : null}
      {children}
    </div>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  /** "current-password" when signing in, "new-password" when creating one, so password managers fill or save. */
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  error?: string;
  hint?: ReactNode;
  /** Figma spaces the field and its messages 8px apart on log in and 12px apart on create password. */
  gap?: "sm" | "md";
  /** Rendered after the hint or error inside the same group, e.g. the "Forgot password?" row. */
  children?: ReactNode;
}

/**
 * Figma "Textfield" with the password visibility toggle. Figma shows no visible label, only the
 * placeholder, so the label is kept for screen readers only. The eye shows while the password is hidden;
 * the eye-slash (not in Figma, added on request) shows while it is visible.
 */
export function PasswordField({
  id,
  label,
  autoComplete,
  value,
  onChange,
  visible,
  onToggleVisible,
  error,
  hint,
  gap = "sm",
  children,
}: PasswordFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint && !error ? `${id}-hint` : undefined;

  return (
    <div className={`grid ${gap === "sm" ? "gap-2" : "gap-3"}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId ?? hintId}
          className="auth-input auth-figma-input auth-figma-input-toggle"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={onToggleVisible}
          className="auth-password-toggle"
        >
          <Image src={visible ? "/images/icon-eye-slash.svg" : "/images/icon-eye.svg"} alt="" width={20} height={20} />
        </button>
      </div>
      {errorId ? <FieldError id={errorId}>{error}</FieldError> : null}
      {hintId ? <p id={hintId} className="auth-field-hint">{hint}</p> : null}
      {children}
    </div>
  );
}

interface EmailIdentityProps {
  email: string;
  onEdit: () => void;
}

/** Figma "Email Chip": 56px, #f1f0ec, email on the left and a semibold Edit on the right. */
export function EmailIdentity({ email, onEdit }: EmailIdentityProps) {
  return (
    <div className="flex h-14 items-center justify-between gap-4 rounded-lg bg-[#F1F0EC] px-4">
      <span className="min-w-0 truncate text-base leading-6 text-[#353241]">{email}</span>
      <button type="button" onClick={onEdit} className="shrink-0 text-base font-semibold leading-6 text-[#18171D] hover:text-[#353241]">
        Edit
      </button>
    </div>
  );
}

interface AuthStepHeaderProps {
  onBack: () => void;
  email: string;
  onEditEmail: () => void;
}

/** Back arrow and the "Email Chip" that open every password and reset step. */
export function AuthStepHeader({ onBack, email, onEditEmail }: AuthStepHeaderProps) {
  return (
    <>
      <BackArrowButton onClick={onBack} />
      <EmailIdentity email={email} onEdit={onEditEmail} />
    </>
  );
}

interface BackButtonProps {
  onClick: () => void;
  label?: string;
}

/** Figma's 16px arrow-left icon; `.auth-back-arrow` extends the hit area to 44px without changing layout. */
export function BackArrowButton({ onClick, label = "Go back" }: BackButtonProps) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="auth-back-arrow">
      <Image src="/images/icon-arrow-left.svg" alt="" width={16} height={16} />
    </button>
  );
}

interface FieldErrorProps {
  id: string;
  children: ReactNode;
}

/** Figma error row: 14px warning icon + Inter 12px #db332e, 6px apart. */
export function FieldError({ id, children }: FieldErrorProps) {
  return (
    <p id={id} role="alert" className="auth-field-error">
      <Image src="/images/icon-warning.svg" alt="" width={14} height={14} className="shrink-0" />
      {children}
    </p>
  );
}
