"use client";

import { useEffect, useState } from "react";
import { OtpScreen } from "@/components/auth/screens/otp-screen";
import { CreatePasswordScreen, LoginPasswordScreen, ResetConfirmationScreen, ResetRequestScreen } from "@/components/auth/screens/password-screens";
import { ProfileScreen } from "@/components/auth/screens/profile-screen";
import { SignInScreen } from "@/components/auth/screens/sign-in-screen";
import type { ContactMethod, CreatorProfile } from "@/components/auth/types";
import { WebsitePreview } from "@/components/auth/website-preview";
import { DEMO_EXISTING_EMAIL } from "@/lib/auth/demo-data";
import { isCompletePhone, isValidEmail, normalizePhone } from "@/lib/auth/validation";

type FlowStep =
  | "entry"
  | "login-password"
  | "create-password"
  | "reset-request"
  | "reset-confirmation"
  | "otp"
  | "profile"
  | "website-preview";

const INVALID_EMAIL_ERROR = "Please enter a valid email address.";

interface AuthFlowProps {
  isActive: boolean;
  /** Called when the flow ends (log in, or finishing the website step). Figma's next screen, the Dashboard, is not built yet. */
  onComplete: () => void;
}

/**
 * Sign in and creator onboarding (Figma "01 — Creator Registration & Login"). This component only decides which step
 * shows and carries what later steps need; each screen keeps its own form state, so leaving a step clears it.
 */
export function AuthFlow({ isActive, onComplete }: AuthFlowProps) {
  const [step, setStep] = useState<FlowStep>("entry");
  const [contactMethod, setContactMethod] = useState<ContactMethod>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emailError, setEmailError] = useState("");
  const [profile, setProfile] = useState<CreatorProfile | null>(null);

  // On every step, focus the field to fill straight away if the step marks one, otherwise the step's heading.
  useEffect(() => {
    if (!isActive) return;
    const dialog = document.querySelector(".auth-entry-dialog");
    const target = dialog?.querySelector<HTMLElement>("[data-auth-autofocus]") ?? dialog?.querySelector<HTMLElement>("[data-auth-heading]");
    target?.focus();
  }, [isActive, step]);

  function goToEntry(method: ContactMethod) {
    setStep("entry");
    setContactMethod(method);
    setEmailError("");
  }

  function continueFromEntry() {
    if (contactMethod === "phone") {
      if (isCompletePhone(phone)) setStep("otp");
      return;
    }
    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setEmailError(INVALID_EMAIL_ERROR);
      return;
    }
    setEmail(trimmedEmail);
    setEmailError("");
    setStep(trimmedEmail.toLowerCase() === DEMO_EXISTING_EMAIL ? "login-password" : "create-password");
  }

  function completeProfile(value: CreatorProfile) {
    setProfile(value);
    setStep("website-preview");
  }

  /** Ends the flow and starts again from the first screen if the modal is reopened. */
  function finish() {
    setStep("entry");
    setContactMethod("email");
    setEmail("");
    setPhone("");
    setEmailError("");
    setProfile(null);
    onComplete();
  }

  const emailStep = { email, onEditEmail: () => goToEntry("email") };

  switch (step) {
    case "entry":
      return (
        <SignInScreen
          contactMethod={contactMethod}
          email={email}
          phone={phone}
          emailError={emailError}
          onEmailChange={(value) => { setEmail(value); setEmailError(""); }}
          onPhoneChange={(value) => setPhone(normalizePhone(value))}
          onToggleContactMethod={() => goToEntry(contactMethod === "email" ? "phone" : "email")}
          onContinue={continueFromEntry}
        />
      );
    case "login-password":
      return <LoginPasswordScreen {...emailStep} onBack={() => goToEntry("email")} onLogIn={finish} onForgotPassword={() => setStep("reset-confirmation")} />;
    case "create-password":
      return <CreatePasswordScreen {...emailStep} onBack={() => goToEntry("email")} onCreate={() => setStep("profile")} />;
    case "reset-confirmation":
      return (
        <ResetConfirmationScreen
          {...emailStep}
          onBack={() => setStep("login-password")}
          onBackToLogIn={() => setStep("login-password")}
          onResendLink={() => setStep("reset-request")}
        />
      );
    case "reset-request":
      return <ResetRequestScreen {...emailStep} onBack={() => setStep("reset-confirmation")} onSendLink={() => setStep("reset-confirmation")} />;
    case "otp":
      return <OtpScreen phone={phone} onBack={() => goToEntry("phone")} onVerified={() => setStep("profile")} />;
    case "profile":
      return <ProfileScreen onComplete={completeProfile} />;
    case "website-preview":
      return profile ? <WebsitePreview {...profile} onFinish={finish} /> : null;
  }
}
