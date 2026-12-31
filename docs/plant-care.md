# Plant Care System · Phase 3

## Using care checks

1. Open **My Garden** and choose **Care** on a growing plant. Each plant has its own checks, even when two plants share a species. A nickname or location helps tell them apart.
2. Choose **Add check**. Select **Watering**, **Feeding** or **Other care**. A custom check needs a name, such as “Inspect leaves”. Choose the first date, a number from 1 to 365 and days, weeks or months.
3. Intervals start blank. You can use an optional example, replace it, enter a different interval directly or cancel. The examples are convenient times to inspect the plant. Decide whether to water, feed or take any action when you inspect it. Saving a schedule never records a completion.
4. Expand **Care checks** above the garden cards for active checks in date order. The summary shows how many are due, including overdue checks, or the next date. Choose a row to open that plant. **Edit** changes the schedule. Clear **Include in care checks** to turn one off without losing history.
5. **Complete** records a check and advances the schedule. **Skip** records a separate skipped occurrence. Both require confirmation for future dates. **Snooze 1 day** defers the occurrence. **Undo snooze** restores the original date. View completed and skipped entries in **Care history**.
6. **Pause care** hides all of a plant’s checks from the queue. **Resume care** returns enabled checks with their dates intact. An archived plant stays out of the queue until restored. Its pause setting, schedules and history survive.

## Optional context and alerts

**Growing conditions** accepts a local season and growth stage, each optional. The editor uses source-backed water, fertiliser and maintenance traits from the existing catalogue. Winter and dormancy guidance follows the corresponding explicit choice. Citations open the original source on request. The editor stays usable for an unknown plant or if evidence cannot load. No climate service, geolocation, inferred season or automatic change of interval is involved. Update conditions when they change.

The queue always works without notification permission. **Enable alerts** is an explicit opt-in for the open garden view. Where supported, the browser can show a generic alert when checks are due. It contains no plant name, location, notes or counts. The view suppresses repeats for the same local day. **Turn off alerts** closes the current alert and stops further alerts in that view. Browser-level permission can persist independently. Reloading or leaving the garden resets the app opt-in. Each tab has its own session. There is no service worker, push delivery, background scheduling or guarantee of exact delivery while a tab is suspended.

## Calendar rules and examples

Store local Gregorian calendar days as YYYY-MM-DD. The device timezone determines today. Moving between timezones changes which checks are due and leaves their stored dates untouched. The page rechecks today at one-minute intervals and on focus, visibility and page restoration. Actions read the current date again when invoked.

| Situation | Expected result |
| --- | --- |
| Monthly from 31 January 2025 | 28 February, then 31 March |
| Monthly from 30 January 2024 | 29 February, then 30 March |
| Every 12 months from 29 February 2024 | 28 February in 2025–27, then 29 February 2028 |
| Two days from 8 March 2025 or one week from 1 November in New York | 10 March and 8 November respectively, across both clock changes |
| 10 March 2025 at 02:00 UTC | A 10 March check is due in Tokyo and upcoming in Los Angeles |
| Monthly from 31 January 2025, snoozed on 1 March | Due 2 March. Completing then records one check and advances to 31 March |
| Early completion on 29 January of a 31 January monthly check | After confirmation, the next check is 28 February |
| Paused or archived when a date passes | Resuming or restoring shows the overdue check once |

Advance from the original cadence to the first slot after both the scheduled occurrence and the action date. There is no automatic catch-up history. Snoozing uses the day after the later of today and the current due date. Editing the schedule date or unit resets the monthly anchor and any snooze. Other edits preserve them. A date beyond the supported four-digit year range fails without writing. Edit the date or interval to recover.

## Engineering and recovery

See the [local storage and backup contract](companion-storage.md). Download a fresh backup after changes. Care-only backups require Phase 3 or later. Backups with [journal entries](growth-journal.md) require Phase 4. Retain a copy before switching versions. Phase 2 can still open the same database and its own profile-only files, but its exporter omits care records.

The queue indexes live in memory. Each garden refresh reads the current specimens, settings and schedules in one transaction. History loads by specimen key range on demand, displayed in groups of 20. Only backup operations need all events. A very large garden may eventually need disk-backed date indexes and paged reads. Records remain local to the browser profile and site origin. Sharing a browser profile also shares access to the garden.

Run `npm test`, `npm run lint`, `npm run build`, `npm run test:build`, `npm run test:companion`, `npm run test:visibility`, `npm run test:garden` and `npm run test:care`. Browser suites require installed Chrome, synthetic records and a local build. The care suite simulates notification permissions and checks keyboard and touch workflows in three languages. It does not request real operating system permissions.
