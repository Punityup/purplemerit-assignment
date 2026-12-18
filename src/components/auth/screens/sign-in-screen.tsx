import Image from "next/image";
import { AuthForm, AuthPanel, FieldError } from "@/components/auth/auth-ui";
import type { ContactMethod } from "@/components/auth/types";
import { isCompletePhone } from "@/lib/auth/validation";

interface SignInScreenProps {
  contactMethod: ContactMethod;
  email: string;
  phone: string;
  emailError: string;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onToggleContactMethod: () => void;
  onContinue: () => void;
}

// Icons are the exact Figma exports (frame 1:1527) and keep their native SVG dimensions.
function GoogleIcon() {
  // Figma places the 19.6 × 20 Google mark inside a 20px box, inset 2% from the right.
  return (
    <span aria-hidden="true" className="relative size-5 shrink-0 overflow-hidden">
      <span className="absolute inset-[0_2%_0_0]">
        <Image src="/images/icon-google.svg" alt="" fill />
      </span>
    </span>
  );
}

const SOCIAL_BUTTON_CLASS =
  "social-button flex h-[42px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#E2E0E6] bg-[#FAFAF8] px-6 py-2 text-base font-semibold leading-6 text-[#353241] hover:bg-[#F4F3F1]";

// Figma 1:1527 (email) and 1:1647 / 1:1793 (mobile number).
export function SignInScreen({
  contactMethod,
  email,
  phone,
  emailError,
  onEmailChange,
  onPhoneChange,
  onToggleContactMethod,
  onContinue,
}: SignInScreenProps) {
  const isPhone = contactMethod === "phone";
  const canContinue = isPhone ? isCompletePhone(phone) : email.trim().length > 0;

  return (
    <AuthPanel>
      <AuthForm onSubmit={onContinue} className="auth-card-main flex flex-col items-center">
        <Image src="/images/brand-mark.png" alt="" width={72} height={72} className="brand-mark" />
        <div className="welcome-copy text-center">
          <h1 data-auth-heading tabIndex={-1} className="text-xl font-semibold leading-7 text-[#353241]">Welcome to Creators.app</h1>
          <p className="mt-1 text-base leading-6 text-[#5F5F69]">Please sign in or sign up below.</p>
        </div>

        <div className="auth-fields w-full">
          <div className="mb-6 flex items-center justify-between">
            <label htmlFor="contact" className="text-base font-semibold leading-6 text-[#353241]">
              {isPhone ? "Mobile number" : "Email"}
            </label>
            <button type="button" onClick={onToggleContactMethod} className="contact-toggle inline-flex items-center gap-1.5 text-base font-semibold leading-6 text-[#5F5F69] hover:text-[#353241]">
              {/* Phone mode shows the envelope ("Use Email"), email mode the phone ("Use Mobile Number"). */}
              <Image src={isPhone ? "/images/icon-envelope.svg" : "/images/icon-device-mobile.svg"} alt="" width={16} height={16} className="shrink-0" />
              {isPhone ? "Use Email" : "Use Mobile Number"}
            </button>
          </div>
          <div className="relative">
            {/* Figma shows "+91 00000 00000" as one string: the prefix is placeholder grey until digits are entered. */}
            {isPhone ? <span aria-hidden="true" className={`absolute inset-y-0 left-4 flex items-center text-base leading-6 ${phone ? "text-[#353241]" : "text-[#6C6C77]"}`}>+91</span> : null}
            <input
              id="contact"
              autoComplete={isPhone ? "tel-national" : "email"}
              type={isPhone ? "tel" : "email"}
              inputMode={isPhone ? "tel" : "email"}
              placeholder={isPhone ? "00000 00000" : "you@email.com"}
              value={isPhone ? phone : email}
              onChange={(event) => (isPhone ? onPhoneChange(event.target.value) : onEmailChange(event.target.value))}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "contact-error" : undefined}
              className={`auth-input auth-figma-input ${isPhone ? "phone-input" : ""}`}
            />
          </div>
          {emailError ? <div className="mt-6"><FieldError id="contact-error">{emailError}</FieldError></div> : null}
          <button type="submit" disabled={!canContinue} data-contact={contactMethod} className="continue-button mt-6 h-12 w-full rounded-lg px-6 py-2 text-base font-semibold leading-6 transition-colors disabled:cursor-not-allowed">
            {isPhone ? "Send Code" : "Continue with Email"}
          </button>
        </div>
      </AuthForm>
      {/* Figma's phone frames have no social sign-in section. Social sign-in needs a provider, so the buttons are inert. */}
      {isPhone ? null : (
        <>
          <div className="auth-divider" />
          <div className="social-actions flex flex-col gap-3">
            <button type="button" className={SOCIAL_BUTTON_CLASS}>
              <GoogleIcon />
              Sign in with Google
            </button>
            <button type="button" className={SOCIAL_BUTTON_CLASS}>
              <Image src="/images/icon-apple.svg" alt="" width={20} height={20} className="shrink-0" />
              Sign in with Apple
            </button>
          </div>
        </>
      )}
    </AuthPanel>
  );
}
