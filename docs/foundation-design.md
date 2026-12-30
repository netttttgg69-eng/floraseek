# Botanical interface foundations

Keep the dark foliage background, light serif headings, restrained rules, botanical photos and sans-serif controls. The foundation extends the established styles in `src/styles/index.css` with `src/styles/foundation.css`. Use the exports in `src/components/ui.jsx` inside the existing language provider. Pass translated text and use native links for navigation.

| Element | Convention and live example |
| --- | --- |
| Typography | Use one h1 and ordered h2/h3 headings. SectionHeader accepts a headingRef for step changes. Use --serif, --sans, --type-label and --type-heading to retain locale-specific fonts. |
| Colour | Use --ground, --panel-fill, --line, --ink and --muted. Pair --action-fill with --action-ink. The existing data-flower-theme attribute controls Meadow, Sunset Bloom, Moon Fern and Rose Glass. Indicate state with text, shape or an icon as well as colour. |
| Spacing and layout | --space-1 through --space-4 are 4, 8, 16 and 24 px at the default root size. Use .container with --gutter and --content. CardGrid follows the existing three, two and one column layout at 50rem and 38rem. Allow translated labels to wrap. |
| Actions | Button defaults to a secondary non-submit button. Set variant to primary for the next step, type to submit for forms and aria-busy for pending work. Use an explicit accessible name for icon buttons. The target size token is 2.75rem. |
| Cards | Card gives an article the plant card treatment. Use it inside CardGrid, with a heading and separate controls. PlantCard adds a photo, facts and actions. Quiz results reuse the same shell. Avoid nesting buttons in links. |
| Modal | Mount Modal conditionally with a translated label, onDismiss and a stable trigger ref. Supply a visible heading. The native dialog handles inert background and constrained focus. Escape, the close button and backdrop dismiss it. Return focus to the opener. Check the Theme Garden on a small screen. |
| Feedback | LoadingStatus announces a real wait in the local language. It has a subtle leaf animation and a static reduced-motion state. PreferenceNotice announces failed manual saves on the page or within the active modal. Keep a previous successful result visible where possible. |

## Interaction review

- **Cross-modal perception.** A checkmark, selection text, visual accent and accessible state agree in the theme chooser. A radio exposes its state to assistive technology. No sound or vibration is required.
- **Habituation.** Reuse the same save and comparison controls, primary action placement, focus ring and dismissal behavior. Do not repeat an introduction before routine tasks.
- **Predictive processing.** Show question progress and move focus to the next heading. Arrow keys change radio choices. Back preserves answers. A failed write never presents a newly saved state.
- **Occupied versus unoccupied time.** Keep the prerender visible during initial loading. Announce the actual canvas, plant or feed operation while it is pending. Avoid artificial delays, simulated percentages and motion that is needed to understand content.
- **Hick’s Law.** Keep one primary next action, group secondary actions, retain advanced filter disclosure and limit the quiz summary to three recommendations.

Verify at 320, 390, 768 and 1440 CSS pixels, with long French labels and Chinese text. Test keyboard-only use, dismissal, narrow scroll regions, reduced motion and denied storage. Automated Chromium checks complement manual screen-reader, zoom and physical-device testing before launch.
