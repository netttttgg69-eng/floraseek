# FloraDoctor · Phase 7

FloraDoctor is a private observation tool in **My Garden**. The initial guide covers indoor potted plants. The structured questions are optional. A plant, photograph, account and stored history are all optional.

**Release status.** The possible explanations are a local editorial preview. The application enables them only for `localhost`, `127.0.0.1` and `[::1]`. Other hosts show a review notice and retain the observation workflow. No guidance was published. Independent horticultural, safety and language review is pending. See the [review checklist](#editorial-review-before-public-use).

## Record a change

1. Open **My Garden → FloraDoctor**. You can also open FloraDoctor on an individual plant card, including an archived plant. The garden header offers access even when the garden is empty or storage is unavailable.
2. Choose a plant if useful. **Link a journal entry** lets you reference one of that plant's existing entries. Only the link and revision are retained. The journal stays independent.
3. Choose the visible changes, growing setting, potting mix condition, light and pace of change. Select **Not sure** when information is missing. Notes and an optional photo are for your own reference. The tool does not interpret text, images or journal content.
4. Select **Review observations**. The local preview explains what each possible pattern fits, shows the selected evidence and offers another observation to make. It offers no definitive diagnosis, confidence score or treatment plan. Compare the details with the individual plant's requirements. If changes persist, spread or concern you, ask a local horticulturist or plant clinic for an assessment.
5. Use **Edit answers** to revisit a selection or close the panel to discard an unsaved draft. **Save observation** writes a snapshot only when requested. The photo checkbox starts off. An invalid photo can be left out without losing the text.

## Inspect or remove history

Open **Saved observations** from the garden header to see the full list. Opening from a plant card shows its own records. Select a date and plant to inspect the saved answers, notes, optional photo and journal reference. If the linked entry changes or disappears, FloraDoctor indicates that it is unavailable. It never substitutes a different entry.

**Delete observation** asks for confirmation and permanently clears that saved observation and its copy of the photo. Other observations, the plant, care schedule and journal remain intact. If a second tab has already deleted the record, refresh history. A rejected save leaves the draft available for review and retry.

Records stay in the current browser profile. Anyone using this profile can read them. Clearing site data or ending a private session can remove them. Garden, FlowerBucks and FloraView files exclude these records. No server backup or account synchronization is available. Links to reference material are fixed and open only on request without a referrer. See [local storage](companion-storage.md#floradoctor-observations).

## Evidence register

Guidance revision 1 uses the following published educational sources. The application uses locally authored observation prompts. Source links provide context and are never queried for an assessment. The rules check for a compatible symptom and a growing condition. A single symptom cannot trigger a suggestion on its own.

| Preview pattern | Supporting observations | Scope of the source |
| --- | --- | --- |
| Moisture shortage | Wilting and dry mix below the surface | Wilting is consistent with very dry conditions and can also occur under excess moisture. [University of Maryland Extension, Watering Indoor Plants](https://www.extension.umd.edu/resource/watering-indoor-plants) |
| Excess moisture | Persistently wet mix and wilting, yellowing or leaf loss | Excess moisture can produce signs shared with other stresses. [University of Maryland Extension, Overwatered Indoor Plants](https://extension.umd.edu/resource/overwatered-indoor-plants) |
| Low light | Dim conditions and elongated growth, yellowing or leaf loss | Spacing, colour and leaf retention can vary with light availability. [University of Minnesota Extension, Lighting for Indoor Plants](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants) |
| Strong light | Direct sun and bleached areas | Excessive light can bleach leaves. Exposure alone does not establish injury. [University of Minnesota Extension, Lighting for Indoor Plants](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants) |
| Mineral buildup | Brown tips and deposits around the pot | Deposits and brown tips can occur with soluble salts. These observations do not measure the salt concentration. [University of Maryland Extension, Watering Indoor Plants](https://www.extension.umd.edu/resource/watering-indoor-plants) |

## Safety and fixture review

The following are conservative product decisions. They do not establish clinical thresholds. The automated fixtures in [doctor.test.js](../tests/doctor.test.js) exercise every row. The implementation in [guidance.js](../src/doctor/guidance.js) defaults to withholding interpretation.

| Case | Expected result | Reason |
| --- | --- | --- |
| Empty check, unknown setting or missing supporting context | Insufficient information | Avoid guessing from a symptom alone. |
| Other growing setting | Outside scope | The evidence register concerns indoor plants. |
| Conflicting moisture readings even with a light clue | Abstain | Compare readings at a consistent depth and time. |
| Rapid decline or spreading change | Prompt referral, no cause suggestion | This takes priority over all other preview rules. |
| Another symptom selected or no matching pair | No supported pattern | The available observations leave other possibilities open. |
| Wilting in dry mix versus wilting in wet mix | Different possible explanations | A shared symptom must not lead automatically to a watering recommendation. |
| Elongation with dim light, bleaching in direct light, brown tips with deposits | Conditional explanation, source and next observation | State the limits of the evidence in each case. |
| Yellow leaves with wet mix and dim light | Both possibilities, no ranking | The available clues do not distinguish the primary cause. |

The engineering review covered these 14 named cases, the full 46,080 combinations of structured responses, localized labels, placeholders, visible caveats, source destinations and browser privacy checks. These checks cannot establish diagnostic accuracy. The rules do not infer a specific disease or pest, recommend pesticides or dosage, change care schedules, award currency or make human, animal or food safety decisions.

## Editorial review before public use

The [editorial first pass](editorial-review.md) covers the three references, the trilingual observation wording and 14 local fixtures. On the tested revision, the public result returned no suggestions across all 46,080 combinations. The following review record belongs to revision 1. Each reviewer should record their name, date, exact commit, language or rule IDs, decision and unresolved concerns. Any change in meaning reopens the affected reviews. Keep the preview restriction until all applicable reviews pass.

| Review | Evidence required | Status |
| --- | --- | --- |
| Horticultural editor | Verify each source in context, relevant plant scope, plausible alternatives, observation prompts and limits | Pending independent review |
| Safety reviewer | Check every abstention, escalation, conflicting input and possible interpretation for unsafe advice or unwarranted certainty | Pending independent review |
| English, French and Simplified Chinese editors | Compare the prompts, choice labels, negations, qualifiers, urgency and source names with the evidence register. Read every fixture in context. | Automated parity and implementation review complete. Independent sign-off pending |
| Privacy and engineering | Exercise local-only processing, denied storage, opt-in media, deletion, broken links, failed writes and the public review gate | See [Phase 7 verification](../PROGRESS.md#phase-7-verification) |

A release owner must verify the recorded approvals and authorize a separate change to the public gate. Repeat the checks for that revision. If a source becomes unsuitable or reviewers cannot agree, withhold the affected guidance and keep observations available. A future rule interpretation needs a new version or a compatible reader for existing records. External processing requires separate explicit approval and a privacy review. No such service is configured.

For a local check run `node --test tests/doctor.test.js`, then `npm run build` and `npm run test:doctor`. The browser suite uses disposable Chrome profiles, synthetic data and locally served build assets. It tests both a loopback host and a simulated public host without reaching either over the network.
