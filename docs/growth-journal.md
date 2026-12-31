# Growth Journal · Phase 4

## Record a change

1. Open **My Garden** and choose **Journal** on a plant. Two plants of the same species have separate journals. The heading shows the plant name and location. Give each plant a nickname to distinguish similar specimens.
2. Select **New entry** and choose the observation date. Add a note, height, spread, leaf count or one photo. Any one of these is sufficient. You can save text without selecting or processing a photo.
3. Optionally link a completed or skipped check from that plant’s care history. This displays the original action and its date alongside the observation. Adding or editing a journal entry never changes the check, schedule or rewards.
4. Choose **Save entry**. The newest observation appears first. Choose **Oldest first** for chronological review. Older entries are shown in groups of 12. Opening a thumbnail shows the whole photograph.
5. Choose **Edit** to revise measurements, date, note, photo or care link. **Delete** shows the entry for review before confirmation. Export a copy first if you want to keep it. Deletion frees a photo only when its last reference disappears. Archived journals remain readable and exportable. Restore the plant before editing.

Dates are stored as local calendar days. Switching timezones leaves the chosen dates unchanged. Entries on the same day are ordered by their creation timestamp with an ID tie-breaker. An edit preserves the original timestamp. Note text is limited to 4,000 UTF-16 code units. Height and spread use centimetres with up to two decimal places. Leaf counts use whole numbers. Values range from 0 to 99,999. A blank field means unknown.

## Compare observations

After a second entry, choose **Compare entries**. The default pair is the earliest and latest observation. Use the selectors to narrow the range. The number beside each date identifies its position in the chronological list, including days with multiple entries. The view displays each note and photo and subtracts the earlier measurement from the later one. A difference is shown only when both observations contain that measurement. A recorded zero counts. Narrow screens stack the observations.

## Photos and privacy

- Choose a JPEG, PNG or WebP file up to 12 MiB and 80 megapixels. Convert other file formats locally before selecting them. The browser decodes the image using its orientation, scales the longest edge to at most 1,800 pixels, and creates a JPEG copy up to 2 MiB. The original stays on the device. The copy omits the original file name and EXIF tags. Transparent areas use a white background.
- One photo can be attached per entry. To record several views on one date, create another entry. Identical stored JPEG bytes share one attachment, even across different plants.
- The garden allows up to 128 distinct photos and 32 MiB of compressed photo data. The journal shows usage across the garden. This measures the app’s photo allowance. The browser can impose a smaller quota. Preparing, exporting and restoring photos requires a secure browser context such as HTTPS or localhost.
- Records and images stay in IndexedDB for the current site origin and browser profile. Other people using that browser profile can read them. No background upload, remote image fetch, account, sync, tracking or external image processing was added. The website itself still requires its normal application assets.
- If a photo fails, choose a smaller file or save the note and measurements alone. A failed replacement leaves the previous choice in the editor. A failed storage transaction leaves the draft open. Remove the attachment before retrying if space is limited. A second tab changing the same entry blocks a stale save. Copy any unsaved text you want to retain before cancelling and reviewing the current entry.

## Export, restore and repair

**Export journal** downloads a JSON file for one plant. It includes its profile, location, notes, care settings, checks, history, observations and referenced photos. **Garden backup → Download backup** includes all plants and their records. Both files contain unencrypted private data. Keep a copy somewhere safe before clearing site data, changing browsers or reverting to a previous client.

In **Garden backup → Choose backup**, preview the counts, then confirm. The importer accepts garden file versions 1, 2 and 3. Clients from earlier phases cannot restore a version 3 file or include journals in their own downloads. Repeated imports skip existing plant IDs, even if a different copy has more entries. To inspect another version without overwriting edits, restore into a fresh browser profile.

A missing photo displays a recovery message. Choose a matching backup, review the number of missing photos, then choose **Restore and repair**. The importer verifies the exact attachment ID referenced by the local entry before restoring the missing bytes. A deleted entry stays deleted. Without a matching backup, use **Edit** to replace the photo or remove it and retain a note or measurement. An incomplete garden cannot be exported as a complete backup. A browser profile that loses all data needs a previously downloaded file for recovery.

See [the storage contract](companion-storage.md) for transaction and format details and [the progress log](../PROGRESS.md) for verification results. Run `npm run test:journal` after a fresh production build. It uses synthetic photos in isolated Chrome profiles.
