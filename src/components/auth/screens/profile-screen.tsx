"use client";

import Image from "next/image";
import { useState } from "react";
import { AuthForm, AuthPanel, PrimaryButton, TextField } from "@/components/auth/auth-ui";
import { CropDialog, UploadFailureDialog } from "@/components/auth/photo-dialogs";
import type { CreatorProfile } from "@/components/auth/types";
import { useProfilePhoto } from "@/components/auth/use-profile-photo";
import { DEMO_TAKEN_USERNAME, USERNAME_SUGGESTIONS } from "@/lib/auth/demo-data";
import { normalizeUsername } from "@/lib/auth/validation";

interface ProfileScreenProps {
  onComplete: (profile: CreatorProfile) => void;
}

// Figma 3f: 1:1583 (initial), 1:1842 (filled), 1:1888 (with photo), 1:1680 / 1:1704 (photo errors), 1:2654 (username taken).
export function ProfileScreen({ onComplete }: ProfileScreenProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameTaken, setUsernameTaken] = useState(false);
  const photo = useProfilePhoto();
  const savedPhoto = photo.photo;
  const isDialogOpen = Boolean(photo.crop) || photo.uploadFailed;

  const fieldsFilled = Boolean(firstName.trim() && lastName.trim() && username);
  // Figma 1:1680 / 1:1704: while a photo error shows, Continue is a muted grey and does nothing until a photo is added.
  const canContinue = fieldsFilled && !photo.error;

  function changeUsername(value: string) {
    setUsername(normalizeUsername(value));
    setUsernameTaken(false);
  }

  function submit() {
    if (!savedPhoto) {
      photo.showRequiredError();
      return;
    }
    if (username === DEMO_TAKEN_USERNAME) {
      setUsernameTaken(true);
      return;
    }
    onComplete({ firstName: firstName.trim(), lastName: lastName.trim(), username, photoUrl: savedPhoto.url, photoZoom: savedPhoto.zoom });
  }

  return (
    <>
      {/* `inert` keeps keyboard and pointer focus inside an open photo dialog. */}
      <AuthPanel className="auth-profile-panel" inert={isDialogOpen}>
        <AuthForm onSubmit={submit} className="auth-profile-content">
          <h1 data-auth-heading tabIndex={-1} className="auth-profile-title">Complete your profile</h1>
          <p className="auth-profile-subtitle">This is how fans will see you.</p>
          <div className="profile-photo-group">
            <label className="profile-photo-upload" htmlFor="profile-photo" data-invalid={photo.error ? "true" : undefined} aria-label={savedPhoto ? "Replace profile photo" : "Upload profile photo"}>
              {savedPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local data URL chosen by the user
                <img src={savedPhoto.url} alt="Profile" className="profile-photo-image h-full w-full object-cover" style={{ transform: `scale(${savedPhoto.zoom})` }} />
              ) : (
                <>
                  <Image src="/images/icon-user.svg" alt="" width={45} height={45} />
                  <span className="profile-photo-add" aria-hidden="true">+</span>
                </>
              )}
            </label>
            <input id="profile-photo" type="file" accept="image/png,image/jpeg" onChange={photo.selectFile} aria-describedby={photo.error ? "profile-photo-error" : undefined} className="sr-only" />
            {savedPhoto ? <label htmlFor="profile-photo" className="profile-photo-replace">Replace Photo</label> : null}
          </div>
          {photo.error ? (
            <p id="profile-photo-error" role="alert" className="profile-photo-error">
              <span className="profile-photo-error-icon" aria-hidden="true" />
              {photo.error}
            </p>
          ) : null}
          <div className="profile-name-row">
            <TextField label="First Name" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="First name" autoComplete="given-name" />
            <TextField label="Last Name" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Last name" autoComplete="family-name" />
          </div>
          {/* Not an account field: autofill would otherwise offer the email here. */}
          <TextField label="Username" value={username} onChange={(event) => changeUsername(event.target.value)} placeholder="Choose a username" name="creator-handle" autoComplete="off" autoCapitalize="none" spellCheck={false} error={usernameTaken ? "This username is already taken." : undefined}>
            {usernameTaken ? (
              <div className="profile-suggestions">
                <span>Try:</span>
                {USERNAME_SUGGESTIONS.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => changeUsername(suggestion)} className="profile-suggestion">{suggestion}</button>
                ))}
              </div>
            ) : null}
          </TextField>
          <p className="profile-url">creators.app/{username || "username"}</p>
          <PrimaryButton type="submit" disabled={!canContinue} data-photo={savedPhoto ? "ready" : undefined} data-blocked={photo.error ? "true" : undefined}>Continue</PrimaryButton>
        </AuthForm>
      </AuthPanel>
      {photo.crop ? (
        <CropDialog imageUrl={photo.crop.url} zoom={photo.crop.zoom} onZoomChange={photo.setCropZoom} onCancel={photo.cancelCrop} onSave={photo.saveCrop} />
      ) : null}
      {photo.uploadFailed ? <UploadFailureDialog onCancel={photo.dismissFailure} onRetry={photo.retry} /> : null}
    </>
  );
}
