# Creators.app — Registration, Login and Bookings

A front-end build of Creators.app flows, made for the PurpleMerit assignment. A creator opens a sign-in modal from a placeholder landing page, signs in or creates an account with email or a mobile number, completes a profile and previews their creator website. They then land in the dashboard on **Bookings**, where they set when people can book them and answer call requests.

> **Everything is mocked.** There is no backend, database or email/SMS service. Accounts, passwords, codes, reset links, booking settings and calls are simulated in the browser, and nothing is stored: refreshing the page starts over.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router)
- React 19
- TypeScript (strict)
- Tailwind CSS 4, plus custom CSS in `src/app/globals.css`
- `next/font` for Geist and Inter (whole app), Manrope (dashboard avatars) and Figtree, DM Sans and Urbanist (website preview fonts)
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
- **After sign-in or finishing onboarding:** the dashboard opens on **Bookings** (`/bookings`). The modal stays up until the dashboard has loaded, so a slow connection never shows the landing page in between.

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

## Bookings

The dashboard (sidebar plus page) hosts the Bookings section. Only **Bookings** is a working link in the sidebar; the other items are shown as in the design.

1. **Bookings** (`/bookings`). Until availability is saved once, a first-time intro with a hero and a two-step **Get started** card; **Set up bookings** and **Set hours & prices** open Availability. After the first save it shows the calls (step 3).
2. **Availability** (`/bookings/availability`).
   - **Weekly hours:** turn days on or off, add hours with **+** (the start and end pickers grey out times already in use), and copy one day's hours to other days (days that already match are shown but cannot be picked).
   - **Unavailable days:** remove a period with ✕, or add one in a calendar that blocks past days and days already off. It warns about booked calls on the chosen days.
   - **Booking rules** (break, notice, how far ahead) with **Reset to recommended**, the time zone, and the read-only **Barter collaborations** card.
   - **Save availability** is enabled only when something has changed. It shows **Saving…**, then a confirmation toast.
   - **Unsaved changes:** following a link away (the back link or the sidebar) or choosing the **Pricing** tab asks you to save or discard first. Reloading or closing the tab gets the browser's own prompt. The Pricing screen is not in the design, so the tab only shows this prompt.
   - **Floating booking link:** **Copy** copies the link; **Open** has no page to open yet.
3. **Calls** (`/bookings` after the first save).
   - Totals for the week, and **Manage availability & Pricing** back to Availability.
   - **Needs your response:** each request shows the fan, call type, price, time and how long is left to answer. **Accept** moves it to Upcoming. **Decline** opens a dialog with a reason, an optional message and the booking-link option, then removes the request and shows a toast with **Undo**. **View details** opens a side panel with the full request and the same actions.
   - **Upcoming:** booked calls, soonest first. Today's call counts down, shows **Join** in its last 10 minutes, then **Live** and **Join now** once it starts; the **Next call** card follows the same steps. **Cancel all upcoming calls** in the **⋯** menu cancels every upcoming call at once (the design has no confirmation step).
   - **Call reminders:** on any dashboard page, a card in the top-right corner appears 30 minutes before a call (**Remind me in 5 min** hides it for 5 minutes) and again when the call starts.
   - A section with nothing left in it is hidden.

**Mock behaviour**

- "Today" is fixed to **12 October 2026**, the week shown in the design, so the calendar matches it.
- Saving waits briefly to stand in for a request. Saved settings and calls last while you move between dashboard pages. A reload resets them and brings back the first-time intro.
- **Demo clock:** the calls run on a clock that starts at **1:45 PM** and then keeps real time, so the 4:00 PM call reaches each state on its own. To start it at another time, open any dashboard page with `?at=HH:MM` (24-hour). For example, `/bookings/availability?at=15:52` gives the join window and `?at=16:02` a live call; then change something and save availability to reach the calls. The clock is not shown on screen.
- Joining a call, call details, past calls and the AI agent's conversations are not in the design, so **Join**, **Open lobby**, **Details**, **Past calls** and **View all** have nowhere to go yet.
- The unavailable-days warning lists the fan calls currently on the Calls page (so accepting or cancelling calls changes it) plus one sample brand call, **Mamaearth** (Thu 22 Oct). Pick **20–22 Oct** to see Ananya Rao and Mamaearth, as in the design.

The demo values live in `src/lib/bookings/demo-data.ts`.

## Responsive design

- **Landing page:** the header switches to a menu button with a collapsible navigation at 800px and below. The hero and its buttons resize down to 360px-wide screens.
- **Authentication modal:** centred card up to 600px wide that scrolls within the screen. Spacing and type tighten on small screens.
- **Website preview:** fills the screen.
  - The fixed-width (800px) site mock is scaled to fit its column.
  - The customisation panel moves below the preview at 1100px and below.
  - Cards and buttons stack at 640px and below.
- **Dashboard:** below 1024px the sidebar becomes a drawer opened from a top bar. On Availability and Calls, the side cards move below the main column under 1280px. On smaller screens each day's hours wrap onto their own line, and the totals go from four columns to two, then one.
- **Touch:** on touch devices, buttons and links have tap targets of at least 44px.

## Project structure

```text
src/
  app/                      Root layout, page and global styles
    (dashboard)/            Dashboard layout and the Bookings routes
  components/
    landing/                Landing page and the modal that hosts the flow
    auth/
      auth-flow.tsx         Step navigation for the whole flow
      auth-ui.tsx           Shared form pieces (form wrapper, fields, buttons, errors)
      screens/              One file per step: sign in, password and reset, code, profile
      photo-dialogs.tsx     Crop and upload-failed dialogs
      website-preview.tsx   Website preview step
    dashboard/              Dashboard shell, sidebar and the unsaved-changes navigation guard
    bookings/               Bookings intro, shared booking UI and the saved-settings provider
      availability/         Availability editor with its cards, pickers, popover and modals
      calls/                Calls landing, request panel and dialogs, reminders, demo clock and calls state
    ui/                     Modal and toast shared by dashboard pages
  lib/auth/
    validation.ts           Validation and formatting rules
    demo-data.ts            Mock backend values
  lib/bookings/             Time, date, availability and call rules, plus mock booking data
public/images/              Icons and images exported from the design
```
