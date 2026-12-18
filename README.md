# Creators.app — Creator Registration & Login

A front-end build of the **Creator Registration & Login** flow for Creators.app, made for the PurpleMerit assignment. A creator opens a sign-in modal from a placeholder landing page, signs in or creates an account with email or a mobile number, completes a profile, and previews their creator website.

> **Authentication is mocked.** There is no backend, database or email/SMS service. Accounts, passwords, codes and reset links are simulated in the browser, and nothing is stored: refreshing the page starts over.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router)
- React 19
- TypeScript (strict)
- Tailwind CSS 4, plus custom CSS in `src/app/globals.css`
- `next/font` for Geist and Inter (whole app) and Figtree, DM Sans and Urbanist (website preview fonts)
- ESLint (`eslint-config-next`)

No other runtime dependencies.

## Getting started

Requires **Node.js 20.9 or later** and npm.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Script          | Purpose                          |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the development server     |
| `npm run build` | Create a production build        |
| `npm run start` | Serve the production build       |
| `npm run lint`  | Run ESLint                       |

Type-check with `npx tsc --noEmit`. No environment variables are needed.

## Demo guide

| To see                       | Do this                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| Log in (existing account)    | Email `aanya@example.com`, then any valid password, e.g. `Mypass@99`                       |
| Sign up (new account)        | Any other valid email, then create a valid password                                        |
| Mobile sign-in               | **Use Mobile Number**, any 10-digit number, then code **`482916`**                         |
| Wrong password / wrong code  | A password that breaks the rules below, or any code other than `482916`                    |
| Username already taken       | Username `aanya` on the profile step (suggestions appear below it)                         |

**Mock behaviour**

- **Passwords:** any password with 8+ characters including a letter, a number and a symbol is accepted, so the demo never gets stuck on an unknown password. Anything else shows an error.
- **Existing vs new account:** decided only by the email. `aanya@example.com` is treated as registered; every other valid email goes to account creation.
- **Verification code:** no SMS is sent. Only `482916` is accepted. "Resend code" unlocks after 30 seconds and clears the boxes.
- **Password reset:** no email is sent. The screens show the reset journey only.
- **Google / Apple sign-in:** shown as in the design but not connected to any provider.
- **After sign-in or finishing onboarding:** the next screen in the design (Dashboard) is not built yet, so the modal closes and the flow resets.

The demo values live in `src/lib/auth/demo-data.ts`. They are placeholders, not credentials or secrets.

## Implemented flow

1. **Landing page.** Placeholder hero and navigation. **Sign In**, **Join as a Creator** and **Get Started** open the authentication modal.
2. **Sign in or sign up.** Email field, switchable to an Indian mobile number (`+91`, formatted as you type, pasted `+91` handled). Email format is validated.
3. **Enter your password** (existing account). Show/hide toggle, incorrect-password state and **Forgot password?**.
4. **Password reset.** **Check your inbox**, then **Resend link** opens **Reset your password**; **Back to Log In** returns to the password step.
5. **Create a password** (new account). Shows the password guidance, plus an error when the rules are not met.
6. **Enter verification code** (mobile). Six boxes with auto-advance, Backspace and arrow-key navigation, full-code paste, one-time-code autofill, an error state and a resend countdown.
7. **Complete your profile.**
   - First name, last name and username. Usernames are limited to lowercase letters, numbers, `.` and `_`, with a live `creators.app/<username>` preview.
   - Required profile photo, PNG or JPG under 5 MB, with a crop dialog and zoom slider.
   - Errors for missing photo, wrong type, file too large and upload failure.
   - Taken-username suggestions.
8. **Website preview.**
   - A scaled preview of the creator's site, using their name, username and photo.
   - Four accent colours and four fonts that update the preview live.

**Keyboard and accessibility**

- Enter submits each step's main action, and does nothing while that action is disabled.
- Escape closes the modal; inside a photo dialog it closes only that dialog.
- Focus is kept inside the modal and photo dialogs, moves to each new step, and returns to the button that opened the modal.
- Fields have labels, errors are announced, and controls expose their state (for example the password toggle).

## Responsive design

- **Landing page:** the header switches to a menu button with a collapsible navigation at 800px and below. The hero and its buttons resize down to 360px-wide screens.
- **Authentication modal:** centred card up to 600px wide that scrolls within the screen. Spacing and type tighten on small screens.
- **Website preview:** fills the screen.
  - The fixed-width (800px) site mock is scaled to fit its column.
  - The customisation panel moves below the preview at 1100px and below.
  - Cards and buttons stack at 640px and below.
- **Touch:** on touch devices, buttons and links have tap targets of at least 44px.

## Project structure

```text
src/
  app/                      Root layout, page and global styles
  components/
    landing/                Landing page and the modal that hosts the flow
    auth/
      auth-flow.tsx         Step navigation for the whole flow
      auth-ui.tsx           Shared form pieces (form wrapper, fields, buttons, errors)
      screens/              One file per step: sign in, password and reset, code, profile
      photo-dialogs.tsx     Crop and upload-failed dialogs
      website-preview.tsx   Website preview step
  lib/auth/
    validation.ts           Validation and formatting rules
    demo-data.ts            Mock backend values
public/images/              Icons and images exported from the design
```
