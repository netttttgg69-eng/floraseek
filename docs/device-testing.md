# Floraseek 2.0 device and accessibility test

[Open the preview](https://floraseek-51fifoewa-floraseek.vercel.app/) · [Français](https://floraseek-51fifoewa-floraseek.vercel.app/fr/) · [简体中文](https://floraseek-51fifoewa-floraseek.vercel.app/zh-hans/)

![Scan to open the same Floraseek test build on a phone](preview-qr.png)

**Candidate `9a8b1ec` · Preview only**

Stay on the [same preview address](https://floraseek-51fifoewa-floraseek.vercel.app/) throughout the test. If the address changes to a different host during an internal journey, stop and record which control took you there. Do not use the production site for this test.

## Before you start

- Use a spare browser profile or test device. Treat the preview link as public. Use made-up names and a plain test picture without people, location or identifying details. The [preview plant photo](https://floraseek-51fifoewa-floraseek.vercel.app/images/catalogue/amsonia-tabernaemontana.webp) is available as a test file on devices that support WebP. Never import a real garden, backup, reward ledger or photo.
- Use a regular browser tab for the restart test. Keep the same browser, profile and preview address. Local storage belongs to that combination. A different phone or origin should start empty.
- Record the device, software versions, language and accessibility settings below. Use the tester's preferred screen reader gestures and speech rate. On shared devices record the original settings and restore them afterward.
- Use the [English garden](https://floraseek-51fifoewa-floraseek.vercel.app/my-garden) to start without asking for location, notifications or an account. Select a different language in the site menu. Repeat key actions in English, French and Simplified Chinese with a reader of each language. A saved language can affect the next visit to the homepage. The links below open English pages. To keep a different language, use the site navigation after choosing it.

## First pass on each device

| ID | Action | Expected result |
| --- | --- | --- |
| A | Start at My Garden. Move by heading and landmark. Open the menu, search, language picker and backup dialog one at a time, then dismiss them. With a keyboard, use Tab, Shift+Tab, Enter and Escape. | One main heading, a keyboard bypass to content and controls with meaningful spoken names. Expanded state changes. The dialog traps focus until closed. Closing returns focus to the opener. |
| B | In [Finder](https://floraseek-51fifoewa-floraseek.vercel.app/finder), type **Amsonia tabernaemontana**. Open [Eastern Bluestar](https://floraseek-51fifoewa-floraseek.vercel.app/plants/amsonia-tabernaemontana), expand the guide sections, save and select for comparison. Repeat with Pothos. | The search result leads to the matching name and labeled photo. Guide buttons announce expanded state. Saved and comparison states persist. [Comparison](https://floraseek-51fifoewa-floraseek.vercel.app/compare) has understandable row and column labels. |
| C | Add the same plant twice to My Garden as **Window A** and **Window B**. Type with the on-screen keyboard open. Create a care task for A, snooze it and complete it once. | Keyboard leaves the current field and save action reachable. The two plants stay distinguishable. Only A changes and has one completion. The next date and status are understandable without colour. |
| D | On A, record two journal entries on different dates, one with a test image. Compare entries. Cancel a second image selection. Rotate while editing. | Dates, photo and observations remain with A. Cancel and rotation preserve edits. The reader can identify the controls and move out of the comparison. |
| E | In FloraDoctor, record yellow leaves with wet soil, dim light and a steady pace. Review without saving a photo. | The review notice appears. No unapproved explanations appear on this host. Dismissing returns to the opening control. |
| F | Reload, close the browser normally and reopen this exact link. Export the garden. On a **second empty test profile** preview and restore the file, then preview it again. | Both plants, schedule, journal and test image return. Duplicate preview identifies existing records. Garden backup excludes reward balances, designs and FloraDoctor history. Keep the first profile intact. If the second profile is on a different device, use a local transfer of the synthetic test file. |

## Second pass and stress cases

1. **Layout and motion.** With large text, reduced motion and zoom, repeat A–D in portrait and landscape. At 200% and 400% desktop zoom check that visible focus stays on screen. A wide table can scroll within its frame. Controls and text elsewhere should remain readable and reachable. Repeat with a contrasting FlowerBucks theme.
2. **Discovery.** Finish the [quiz](https://floraseek-51fifoewa-floraseek.vercel.app/find-my-plant) with a keyboard or screen reader, go back and change an answer. Check the spoken question number and results. Try a search with no matches on the [blog](https://floraseek-51fifoewa-floraseek.vercel.app/blog) and recover by clearing it. Find a photo credit in [About](https://floraseek-51fifoewa-floraseek.vercel.app/about#image-credits).
3. **Visual editor.** In [FloraView](https://floraseek-51fifoewa-floraseek.vercel.app/floraview), choose the sample room. Add and move a plant using the layer controls, save, reopen and export a PNG. Confirm the file opens and the layer controls are usable without dragging.
4. **Errors.** In the second profile, cancel a backup import, then select a harmless invalid text file where supported. Check for readable and announced feedback, an available retry and an intact garden. Deny an optional permission if prompted. Verify the core workflow remains usable.

## Evidence to retain locally

Record **pass**, **fail**, **blocked** or **untested** for each ID. A simulated viewport or a parsed accessibility tree cannot establish a physical-device or speech result.

| Device and reader | OS, browser and reader versions | Language and settings | A–F | Second pass | Issue owner |
| --- | --- | --- | --- | --- | --- |
| iPhone Safari with VoiceOver | | | Untested | Untested | |
| Android Chrome with TalkBack | | | Untested | Untested | |
| macOS Safari with VoiceOver | | | Untested | Untested | |
| Windows Chrome or Firefox with NVDA | | | Untested | Untested | |

For each issue, record the test ID, build URL, steps, expected result, observed behaviour or spoken phrase, frequency and severity. Include synthetic evidence only. Stop that journey for data loss, a private value leaving the device, an inaccessible essential action or an unexpected production redirect. Retain the test profile for investigation. Retest the same case after a fix.

Physical device and reviewer sign-off remain open. This preview carries no authorization for production. See the [release report](release-readiness.md) for the recovery procedure and outstanding reviews.
