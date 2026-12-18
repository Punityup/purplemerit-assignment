"use client";

import { useState } from "react";
import { AuthForm, AuthPanel, AuthStepHeader, AuthTitle, PasswordField, PrimaryButton } from "@/components/auth/auth-ui";
import { isStrongPassword } from "@/lib/auth/validation";

const PASSWORD_GUIDANCE = "Use 8+ characters with a mix of letters, numbers & symbols.";
const WEAK_PASSWORD_ERROR = "Password must be 8+ characters and include a letter, a number, and a symbol.";
const INCORRECT_PASSWORD_ERROR = "Incorrect password. Try again or reset it.";

/** Password, its visibility and its error, as both password steps hold them. */
function usePasswordInput() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  return {
    password,
    visible,
    error,
    setError,
    change(value: string) {
      setPassword(value);
      setError("");
    },
    toggleVisible() {
      setVisible((isVisible) => !isVisible);
    },
  };
}

interface PasswordStepProps {
  email: string;
  onBack: () => void;
  onEditEmail: () => void;
}

interface LoginPasswordScreenProps extends PasswordStepProps {
  onLogIn: () => void;
  onForgotPassword: () => void;
}

// Figma 3b "Enter your password" (existing account), including the incorrect-password state.
export function LoginPasswordScreen({ email, onBack, onEditEmail, onLogIn, onForgotPassword }: LoginPasswordScreenProps) {
  const input = usePasswordInput();

  function logIn() {
    // No backend: any password in the required format signs in, so the demo never gets stuck on an unknown password.
    if (!isStrongPassword(input.password)) {
      input.setError(INCORRECT_PASSWORD_ERROR);
      return;
    }
    onLogIn();
  }

  return (
    <AuthPanel>
      <AuthForm onSubmit={logIn}>
        <AuthStepHeader onBack={onBack} email={email} onEditEmail={onEditEmail} />
        <AuthTitle title="Enter your password" description="Welcome back! Enter your password to continue." />
        <PasswordField
          id="login-password"
          label="Enter your password"
          autoComplete="current-password"
          value={input.password}
          onChange={input.change}
          visible={input.visible}
          onToggleVisible={input.toggleVisible}
          error={input.error}
        >
          <div className="flex justify-end">
            <button type="button" onClick={onForgotPassword} className="text-base font-semibold leading-6 text-[#18171D] hover:text-[#353241]">Forgot password?</button>
          </div>
        </PasswordField>
        <PrimaryButton type="submit" disabled={!input.password}>Log In</PrimaryButton>
      </AuthForm>
    </AuthPanel>
  );
}

interface CreatePasswordScreenProps extends PasswordStepProps {
  onCreate: () => void;
}

// Figma 3b "Create a password" (new account), including the weak-password state.
export function CreatePasswordScreen({ email, onBack, onEditEmail, onCreate }: CreatePasswordScreenProps) {
  const input = usePasswordInput();

  function create() {
    if (!isStrongPassword(input.password)) {
      input.setError(WEAK_PASSWORD_ERROR);
      return;
    }
    onCreate();
  }

  return (
    <AuthPanel>
      <AuthForm onSubmit={create}>
        <AuthStepHeader onBack={onBack} email={email} onEditEmail={onEditEmail} />
        <AuthTitle title="Create a password" description="You're creating a new Creators.app account." />
        <PasswordField
          id="create-password"
          label="Create a password"
          autoComplete="new-password"
          gap="md"
          value={input.password}
          onChange={input.change}
          visible={input.visible}
          onToggleVisible={input.toggleVisible}
          error={input.error}
          hint={PASSWORD_GUIDANCE}
        />
        <PrimaryButton type="submit" disabled={!input.password || Boolean(input.error)}>Create Account</PrimaryButton>
      </AuthForm>
    </AuthPanel>
  );
}

interface ResetRequestScreenProps extends PasswordStepProps {
  onSendLink: () => void;
}

// Figma 3b-recovery-1 "Reset Password (Request)", reached from "Resend link".
export function ResetRequestScreen({ email, onBack, onEditEmail, onSendLink }: ResetRequestScreenProps) {
  return (
    <AuthPanel>
      <AuthForm onSubmit={onSendLink}>
        <AuthStepHeader onBack={onBack} email={email} onEditEmail={onEditEmail} />
        <AuthTitle title="Reset your password" description="We'll send a reset link to the email above." />
        <PrimaryButton type="submit">Send Reset Link</PrimaryButton>
      </AuthForm>
    </AuthPanel>
  );
}

interface ResetConfirmationScreenProps extends PasswordStepProps {
  onBackToLogIn: () => void;
  onResendLink: () => void;
}

// Figma 3b-recovery-2 "Check Your Inbox": "Forgot password?" opens this first; "Resend link" leads to the request.
export function ResetConfirmationScreen({ email, onBack, onEditEmail, onBackToLogIn, onResendLink }: ResetConfirmationScreenProps) {
  return (
    <AuthPanel>
      <AuthForm onSubmit={onBackToLogIn}>
        <AuthStepHeader onBack={onBack} email={email} onEditEmail={onEditEmail} />
        <AuthTitle title="Check your inbox" description={`We've sent a password reset link to ${email}.`} />
        <PrimaryButton type="submit">Back to Log In</PrimaryButton>
        <p className="auth-resend-link">Didn&apos;t get it? <button type="button" onClick={onResendLink}>Resend link</button></p>
      </AuthForm>
    </AuthPanel>
  );
}
