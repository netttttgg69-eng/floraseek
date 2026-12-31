# My Garden

## Using the garden

1. Open **My Garden** from the navigation, or choose **Add to My Garden** on a plant profile or a saved plant card. The three routes are `/my-garden`, `/fr/my-garden` and `/zh-hans/my-garden`.
2. Choose **Add a plant** to search the catalogue. Give the plant a nickname, location, acquisition date or notes if useful. Save it explicitly. Add the same species again for another individual.
3. Choose **Edit** for corrections, including changing a species. **Archive** moves one plant out of Growing. Under **Archived**, select **Restore** to bring it back. The shortlist under Saved Plants remains independent.
4. Choose **Care** on a growing plant to set up [care checks](plant-care.md), manage conditions and review history.
5. Choose **Journal** on a plant to [record and compare growth](growth-journal.md). Archived journals are read-only.
6. Choose **Garden backup → Download backup** to save the full garden, including archived plants, care settings, schedules, history, journal entries and photos. Download again after important changes. Keep the file private. Anyone who can open the file or the same browser profile can read your notes.
7. To move to another browser, open **Garden backup → Choose backup**, review the counts, then choose **Restore missing plants**. Nothing is added until confirmation. Repeating a restore skips existing plant IDs. A matching file can repair a missing journal photo. A backup will not revert newer edits. See the [backup format and recovery rules](companion-storage.md).

## Troubleshooting

- **Unavailable storage.** Check browser site-data permissions, close older Floraseek tabs and choose Try again. Do not clear site data to resolve this error. A failed write leaves the previous saved garden intact.
- **Concurrent changes.** If the editor reports a change from another tab, copy any text you want to retain before loading the newer saved version. Unsaved drafts exist only while the editor is open.
- **Unknown species.** The catalogue ID and details remain on the card. Use Edit to choose an available profile or keep the original ID for a future catalogue.
- **Privacy.** Data stays in IndexedDB for this browser profile and origin. Garden pages are excluded from analytics and the sitemap. The page shell and catalogue images are ordinary website resources. Loading the site still requires those resources. There is no account, cloud copy or automatic backup.

## Engineering handoff

The public entry points pass only the catalogue ID through React Router state. The private route consumes it once. The garden workspace, editor, backup controls, data validation, translations and stylesheet load on demand. Only the generic shell is prerendered. The existing theme, responsive card grid, focus controls and native dialog are reused.

Use `npm test`, `npm run lint`, `npm run build`, `npm run test:build`, `npm run test:visibility`, `npm run test:companion`, `npm run test:garden`, `npm run test:care` and `npm run test:journal`. Browser checks require installed Chrome. They use local build files, isolated synthetic profiles and no production endpoint. The garden suite restarts Chrome and tests restore in a fresh profile.

Phase 3 adds local care checks and optional alerts while the garden is open. Phase 4 adds private growth observations, comparison and bounded photo storage.
