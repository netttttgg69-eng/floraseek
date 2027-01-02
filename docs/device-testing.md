# Floraseek 2.0 device and accessibility test

[Open the preview](https://floraseek-5lojephd7-floraseek.vercel.app/) · [Français](https://floraseek-5lojephd7-floraseek.vercel.app/fr/) · [简体中文](https://floraseek-5lojephd7-floraseek.vercel.app/zh-hans/)

![Scan to open the same Floraseek test build on a phone](preview-qr.png)

**Candidate `215b48a` · Preview only**

This Git preview includes the [two approved French descriptions](editorial-review.md#other-french-descriptions-for-review) and the [approved French giant taro correction](editorial-review.md#french-giant-taro). Records on the earlier preview stay in that browser and origin. Start with synthetic data here. Stay on the [same preview address](https://floraseek-5lojephd7-floraseek.vercel.app/) throughout the test. If the address changes to a different host during an internal journey, stop and record which control took you there. Do not use the production site for this test.

## Before you start

- Use a spare browser profile or test device. Treat the preview link as public. Use made-up names and a plain test picture without people, location or identifying details. The [preview plant photo](https://floraseek-5lojephd7-floraseek.vercel.app/images/catalogue/amsonia-tabernaemontana.webp) is available as a test file on devices that support WebP. Never import a real garden, backup, reward ledger or photo.
- Use a regular browser tab for the restart test. Keep the same browser, profile and preview address. Local storage belongs to that combination. A different phone or origin should start empty.
- Record the device, software versions, language and accessibility settings below. Use the tester's preferred screen reader gestures and speech rate. On shared devices record the original settings and restore them afterward.
- Use the [English garden](https://floraseek-5lojephd7-floraseek.vercel.app/my-garden) to start without asking for location, notifications or an account. Select a different language in the site menu. Repeat key actions in English, French and Simplified Chinese with a reader of each language. A saved language can affect the next visit to the homepage. The links below open English pages. To keep a different language, use the site navigation after choosing it.

## First pass on each device

| ID | Action | Expected result |
| --- | --- | --- |
| A | Start at My Garden. Move by heading and landmark. Open the menu, search, language picker and backup dialog one at a time, then dismiss them. With a keyboard, use Tab, Shift+Tab, Enter and Escape. | One main heading, a keyboard bypass to content and controls with meaningful spoken names. Expanded state changes. The dialog traps focus until closed. Closing returns focus to the opener. |
| B | In [Finder](https://floraseek-5lojephd7-floraseek.vercel.app/finder), type **Amsonia tabernaemontana**. Open [Eastern Bluestar](https://floraseek-5lojephd7-floraseek.vercel.app/plants/amsonia-tabernaemontana), expand the guide sections, save and select for comparison. Repeat with Pothos. | The search result leads to the matching name and labeled photo. Guide buttons announce expanded state. Saved and comparison states persist. [Comparison](https://floraseek-5lojephd7-floraseek.vercel.app/compare) has understandable row and column labels. |
| C | Add the same plant twice to My Garden as **Window A** and **Window B**. Type with the on-screen keyboard open. Create a care task for A, snooze it and complete it once. | Keyboard leaves the current field and save action reachable. The two plants stay distinguishable. Only A changes and has one completion. The next date and status are understandable without colour. |
| D | On A, record two journal entries on different dates, one with a test image. Compare entries. Cancel a second image selection. Rotate while editing. | Dates, photo and observations remain with A. Cancel and rotation preserve edits. The reader can identify the controls and move out of the comparison. |
| E | In FloraDoctor, record yellow leaves with wet soil, dim light and a steady pace. Review without saving a photo. | The review notice appears. No unapproved explanations appear on this host. Dismissing returns to the opening control. |
| F | Reload, close the browser normally and reopen this exact link. Export the garden. On a **second empty test profile** preview and restore the file, then preview it again. | Both plants, schedule, journal and test image return. Duplicate preview identifies existing records. Garden backup excludes reward balances, designs and FloraDoctor history. Keep the first profile intact. If the second profile is on a different device, use a local transfer of the synthetic test file. |

## Second pass and stress cases

1. **Layout and motion.** With large text, reduced motion and zoom, repeat A–D in portrait and landscape. At 200% and 400% desktop zoom check that visible focus stays on screen. A wide table can scroll within its frame. Controls and text elsewhere should remain readable and reachable. Repeat with a contrasting FlowerBucks theme.
2. **Discovery.** Finish the [quiz](https://floraseek-5lojephd7-floraseek.vercel.app/find-my-plant) with a keyboard or screen reader, go back and change an answer. Check the spoken question number and results. Try a search with no matches on the [blog](https://floraseek-5lojephd7-floraseek.vercel.app/blog) and recover by clearing it. Find a photo credit in [About](https://floraseek-5lojephd7-floraseek.vercel.app/about#image-credits).
3. **Visual editor.** In [FloraView](https://floraseek-5lojephd7-floraseek.vercel.app/floraview), choose the sample room. Add and move a plant using the layer controls, save, reopen and export a PNG. Confirm the file opens and the layer controls are usable without dragging.
4. **Errors.** In the second profile, cancel a backup import, then select a harmless invalid text file where supported. Check for readable and announced feedback, an available retry and an intact garden. Deny an optional permission if prompted. Verify the core workflow remains usable.

## Retest the editorial changes

1. In French Finder, search for **Palmier bambou**. Save and compare both results. Confirm that *Rhapis excelsa* and *Chamaedorea seifrizii* remain distinguishable by keyboard and speech. Try adding each without a nickname.
2. Read the pet guide and beginner article in each language. Check urgency, wet and dry conditions and the localized source label against the [review register](editorial-review.md).
3. In FloraDoctor, check the privacy and diagnosis limits before entering information. Repeat E with a rapid change. The public screen should continue to withhold explanations.
4. Open [Alocasia géant](https://floraseek-5lojephd7-floraseek.vercel.app/fr/plants/alocasia-macrorrhizos). Expand **Comment entretenir votre plante** and check that the ingestion warning and the distinction from food taro are accessible. Add two plants as **Fenêtre A** and **Fenêtre B**. Check the accents and specimen-specific action names after reload.
5. Follow Finder to [French tarragon](https://floraseek-5lojephd7-floraseek.vercel.app/fr/plants/artemisia-dracunculus) and [Jack-in-the-pulpit](https://floraseek-5lojephd7-floraseek.vercel.app/fr/plants/arisaema-triphyllum). Check that the care precautions are accessible. Compare each page description with the [approved French descriptions](editorial-review.md#other-french-descriptions-for-review) using the offline reader.
6. In FloraView, download a synthetic two-layer design before and after a restart, resize and rotation. Repeat after editing a large photo. Check the background, crop, placement, layer order and dimensions. Record any differing exports, browser version and steps. Keep files local. The [export regression](floraview.md#png-exports-across-restarts) has a renderer fix. Compare new downloads on the same device and browser. Report any colour, background or placement changes.
7. Review contrast on images, translucent panels, selected controls and focus indicators across all four themes. Check the enlarged About and Contact headings, photo-credit targets and the links to official accounts.

## Evidence to retain locally

Record **pass**, **fail**, **blocked** or **untested** for each ID. A simulated viewport or a parsed accessibility tree cannot establish a physical-device or speech result.

| Device and reader | OS, browser and reader versions | Language and settings | A–F | Second pass | Issue owner |
| --- | --- | --- | --- | --- | --- |
| Physical Mac, keyboard and pointer | macOS 27.3, Safari 27.3 | French, private window, speech untested | Partial A, C and E on `af2c1b6` | French profile and two specimens checked | Engineering |
| iPhone Safari with VoiceOver | | | Untested | Untested | |
| Android Chrome with TalkBack | | | Untested | Untested | |
| macOS Safari with VoiceOver | | | Untested | Untested | |
| Windows Chrome or Firefox with NVDA | | | Untested | Untested | |

### French Mac retest on `af2c1b6`

- On the plant profile, Option-Tab and Return reached main content. Safari exposed the eight-step expanded guide, including the warning in **Connaître les précautions**.
- Both same-species entries retained their accented nicknames and distinct control names after reload. After clicking each opener, Escape then Space reopened Care and Journal for A and FloraDoctor for B. The French introduction stated the limits on diagnosis.
- This was a private session with synthetic records. The test covered keyboard behavior and accessibility labels. Speech, the complete A–F sequence and physical phone behavior remain open.

### Previous Mac retest on `080a0c5`

- **A.** Option-Tab and Return reached main content. After opening Care, Journal or FloraDoctor with a pointer, Escape closed the dialog and Space immediately reopened the same one. Repeat this check with speech enabled.
- **C.** Searching for **Amsonia** exposed one button named **Eastern Bluestar Amsonia tabernaemontana**. Saved **Window A**. The earlier preview also passed scheduling, snoozing, early completion, reload and a text journal entry. Repeat the full two-plant journey on the current candidate.
- **E.** Selected yellow leaves, wet potting mix, dim light and stable pace. The result showed the recorded observations and review notice. No possible causes appeared. Closed without saving a photo, then reopened with Space.

These results belong to the previous preview. The Mac checks used the native accessibility tree and keyboard activation. Spoken output remains untested. See [the device review](release-readiness.md#device-and-accessibility-review) for the separate automated results.

For each issue, record the test ID, build URL, steps, expected result, observed behaviour or spoken phrase, frequency and severity. Include synthetic evidence only. Stop that journey for data loss, a private value leaving the device, an inaccessible essential action or an unexpected production redirect. Retain the test profile for investigation. Retest the same case after a fix.

Physical device and reviewer sign-off remain open. This preview carries no authorization for production. See the [release report](release-readiness.md) for the recovery procedure and outstanding reviews.
