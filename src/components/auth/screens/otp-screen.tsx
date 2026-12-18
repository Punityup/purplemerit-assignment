"use client";

import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { AuthForm, AuthPanel, BackArrowButton, FieldError, PrimaryButton } from "@/components/auth/auth-ui";
import { DEMO_OTP, OTP_RESEND_SECONDS } from "@/lib/auth/demo-data";
import { OTP_LENGTH, formatPhone } from "@/lib/auth/validation";

const OTP_ERROR = "That code didn't match. Try again.";

/** Counts down once a second while above zero; `restart` begins again from `seconds`. */
function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const timeout = window.setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [remaining]);

  return { remaining, restart: () => setRemaining(seconds) };
}

interface OtpScreenProps {
  phone: string;
  onBack: () => void;
  onVerified: () => void;
}

// Figma 1:1628 (initial), 1:1863 (filled) and 1:2626 (incorrect code).
export function OtpScreen({ phone, onBack, onVerified }: OtpScreenProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const countdown = useCountdown(OTP_RESEND_SECONDS);
  // A cleared box is kept as a space so the digits after it stay in place.
  const digits = Array.from({ length: OTP_LENGTH }, (_, index) => (code[index] ?? "").trim());
  const isComplete = digits.every(Boolean);

  function focusDigit(index: number) {
    inputRefs.current[Math.max(0, Math.min(index, OTP_LENGTH - 1))]?.focus();
  }

  function changeDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = code.padEnd(OTP_LENGTH, " ").split("");
    next[index] = digit || " ";
    setCode(next.join("").trimEnd());
    setError("");
    if (digit && index < OTP_LENGTH - 1) focusDigit(index + 1);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) focusDigit(index - 1);
    if (event.key === "ArrowLeft") focusDigit(index - 1);
    if (event.key === "ArrowRight") focusDigit(index + 1);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    setCode(pasted);
    setError("");
    if (pasted) focusDigit(pasted.length - 1);
  }

  function verify() {
    if (code !== DEMO_OTP) {
      setError(OTP_ERROR);
      return;
    }
    onVerified();
  }

  function resend() {
    setCode("");
    setError("");
    countdown.restart();
    focusDigit(0);
  }

  return (
    <AuthPanel>
      <AuthForm onSubmit={verify} className="auth-screen auth-otp-screen">
        <BackArrowButton onClick={onBack} />
        <div className="grid gap-1">
          <h1 className="text-lg font-medium leading-7 text-[#353241]">Enter verification code</h1>
          <p id="otp-description" className="text-base leading-6 text-[#5F5F69]">
            We sent a 6-digit code to <span className="whitespace-nowrap">{formatPhone(phone)}</span>.
          </p>
        </div>
        <div className="auth-otp-row" role="group" aria-label="Six-digit verification code" aria-describedby="otp-description">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => { inputRefs.current[index] = element; }}
              // The code boxes are the only task on this step, so typing starts in the first one.
              data-auth-autofocus={index === 0 ? true : undefined}
              aria-label={`Verification digit ${index + 1}`}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "otp-error" : undefined}
              onChange={(event) => changeDigit(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="auth-otp-input"
            />
          ))}
        </div>
        {error ? <FieldError id="otp-error">{error}</FieldError> : null}
        <p className="auth-otp-resend">
          <span className="text-[#5F5F69]">Didn&apos;t get a code?</span>
          {countdown.remaining > 0 ? (
            <span className="text-[#353241]">Resend in 00:{String(countdown.remaining).padStart(2, "0")}</span>
          ) : (
            <button type="button" onClick={resend} className="font-semibold text-[#5C32FF] underline">Resend code</button>
          )}
        </p>
        <PrimaryButton type="submit" disabled={!isComplete}>Verify</PrimaryButton>
      </AuthForm>
    </AuthPanel>
  );
}
