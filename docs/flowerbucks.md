# FlowerBucks 2.0 · Phase 5

## Use the Theme Garden

Open the flower balance in the header. The same dialog works in English, French and Simplified Chinese.

- **Themes** shows the balance, unlocked appearances and prices. Meadow is free. Sunset Bloom costs 120, Moon Fern 240 and Rose Glass 360. Unlocking applies a theme immediately. Switching between unlocked themes is free.
- **Achievements** explains all four milestones before activation. Choose **Review and enable** to see the starting balance, current theme and unlocked themes. Cancel to keep using the existing reward system. Confirm to use the new ledger in this browser profile. You choose when to claim each reward.
- **Activity** explains the welcome and browsing rewards. After activation it reconciles the opening balance, browsing earnings, milestones and purchases. The opening amount already includes any previous welcome reward. Earlier transactions are not reconstructed.

Plant discovery, saving, comparison, My Garden, care and journaling work without enabling achievements or earning FlowerBucks. There are no purchases with money, transfers of value, account requirements or time-limited challenges.

## Reward policy

| Milestone | Qualifying saved record | FlowerBucks |
| --- | --- | ---: |
| First roots | A plant added to My Garden | 30 |
| Plan ahead | A care check set up for a garden plant | 30 |
| Field notes | A Growth Journal observation | 30 |
| Look back | Observations on two different dates for one plant | 30 |

One claim per milestone per ledger gives a maximum of 120, enough for Sunset Bloom. Existing and restored records count. Archived plants and retained schedules still qualify. Two entries for the same day cannot satisfy Look back. Repeated care, watering, feeding, skipped checks and returning on consecutive days have no achievement reward. A photograph is optional. A claim survives edits, removal of an observation, archive and restore.

The existing welcome reward is 10 once. The standard browsing rate is 10 per 60 seconds, with a 60-second inactivity timeout. The panel displays the configured rate. Focused, visible browsing contributes measured elapsed time in samples of up to five seconds. Long gaps, hidden tabs and idle time are skipped. Changing the system date cannot create a new welcome claim or add elapsed time. A short partial sample can be lost when closing or switching tabs.

After activation, **Pause all earnings** suspends browsing rewards and claims. The balance remains spendable, and you can change themes. Choose **Resume earnings** whenever you want. There is no penalty or catch-up credit for the paused period.

## Back up and recover

1. Before enabling or moving devices, open **Activity → Export rewards**. Save the plain JSON file privately. Anyone with the file or access to this browser profile can read it.
2. Save a separate My Garden backup if you also want the plants, schedules, observations and photos. A reward file includes the balance information, selected and unlocked themes, claims, browsing progress, preferences and qualifying record IDs. It excludes notes, nicknames, photos, locations and care details.
3. In a browser profile without an active 2.0 ledger, open **Activity → Choose backup**. Check the displayed balance and themes, then choose **Restore rewards**. Cancel if the preview looks wrong. The imported balance replaces the displayed balance. It cannot be added to another balance. Restore the garden separately, in either order.
4. If an import stops before publication, reopen the panel. **Review again** checks the staged copy and shows the preview. **Discard import** cancels that pending import and resumes the previous record. If the original has changed, discard the pending copy and start a fresh review. No automatic retry spends or awards points.
5. For a quota or storage error, keep the existing data and check browser storage availability. A newer or damaged file or record blocks the affected operation. Keep the original for recovery. Avoid clearing site storage. There is no server recovery service.

The old v1 record remains in the browser after activation. It stops receiving updates from the new client. Use export and a separate profile to inspect another version. An active v2 ledger cannot be overwritten by a file. Make a fresh export before a code rollback or changing devices. Reverting to a v1 client shows its earlier snapshot and cannot reconcile later v2 activity.

## Scope and verification

The ledger is local to a browser profile and origin. It detects inconsistent files and duplicate receipts. It cannot authenticate a manually edited file, reconcile independent copies or synchronize devices. Treat reward backups as personal data. The application sends no achievement or garden records to a new service.

See the [storage contract](companion-storage.md#flowerbucks-20) for validation and concurrency details. Run `node --test tests/rewards.test.js` for the rules. After `npm run build`, run `npm run test:rewards` and `npm run test:visibility` with local Chrome for the UI, duplicate actions, cross-tab and legacy transfer cases. Use disposable profiles and synthetic records. See [the handoff](../PROGRESS.md) for the complete regression matrix.
