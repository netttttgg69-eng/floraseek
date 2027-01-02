# FloraView Expansion · Phase 6

## Start a layout

Open FloraView, try the sample room or choose a JPG, PNG or WebP from your device. The photo preview lets you cancel before replacing the background. You can still edit and download a PNG without opening the design library or allowing persistent storage.

Select a plant in the library to add it. Drag it with a finger or pointer, resize with the corner handles and rotate with the round handle. The toolbar also offers size, rotation, layer order, reset and removal controls. Select an instance in **In your photo** to work with overlapping plants. With the canvas focused, arrow keys move the selected plant. Hold Shift to move ten display pixels at a time. Escape clears the selection. Delete or Backspace removes that instance from the current canvas.

## Save a named design

1. Choose **Save design** and enter a unique name, up to 80 characters. Names that differ only in case are treated as the same.
2. For a personal photo, decide whether to select **Keep a copy of the room photo on this device**. This starts unchecked each time.
3. Save. Each save creates a new design. Opening a saved design gives you an editable copy. To keep a revision, save it under another name.

| Background | What the browser retains | What reopens |
| --- | --- | --- |
| Sample room | A reference to the built-in sample | The sample and the plant arrangement |
| Personal photo, box unchecked | Layout and frame dimensions | Plants on a plain canvas with the original proportions |
| Personal photo, box checked | Layout and a newly rendered PNG of the background | Plants and the saved background |
| Plain canvas | Layout and frame dimensions | The same plain canvas |

**Replace photo** lets you add a background to a layout or try a different room. Positions are fractions of the frame and plant size follows its shorter side. Changing the aspect ratio can change how plants overlap. Rotation and drawing order stay with each plant.

## PNG exports across restarts

The final export canvas requests a readback-friendly context. In Chrome this keeps pixel sampling consistent between normal and software-only rendering. The interactive preview uses its existing renderer. Saving a room by choice still flattens the background without the plant layers. Opening or exporting an existing design does not rewrite the stored room photo.

An export made with a previous version or a different browser can have slightly different colours at pixel level. Compare new downloads in the same browser version. The layer order, positions, rotation and output dimensions should stay the same after reopening and rotating the screen. Report missing plants, cropping or shifts in placement.

For a regression check, build the site and run `npm run test:designs` with Chrome installed. The first case saves and duplicates a two-layer design, restarts Chrome with accelerated Canvas 2D disabled, checks the stored design, then compares the complete PNG before and after resizing and rotation. Ordinary restart tests in all three languages and the large retained photo test still run.

## Manage saved designs

Choose **Saved designs** in the editor. The list shows a plant thumbnail, name, plant count, background choice and date. Room photos are not displayed in this list.

- **Open** loads a working copy. If another canvas is open, cancel the replacement prompt and save it first to keep unsaved edits.
- **Duplicate** creates a separately named design. For a saved personal room, explicitly choose whether the duplicate should include the photo. A duplicate with a photo counts against the storage limit independently.
- **Rename** changes the saved name and keeps the photo, positions and plants.
- **Delete** requires confirmation. It removes just that design and any associated room copy. This action is permanent. Other saved designs and the open canvas stay intact.

## Privacy and limits

Designs are local to the site and browser profile. Anyone with access to that profile can open them. There is no upload, account, automatic synchronization or server backup. Closing the page loses unsaved changes. Private sessions, browser cleanup or clearing site data can remove saved records.

The optional room copy uses the existing oriented image decoder and PNG export resolution. Original filenames and embedded camera metadata are omitted. The visible content of the photo remains private information. **Download PNG** always includes the current background, even if you chose to omit the room from saved designs. A downloaded PNG is a flattened picture and cannot restore editable plant layers. Garden and reward backups exclude designs.

| Limit | Value |
| --- | --- |
| Source photo | Up to 35 MiB and 80 megapixels |
| Preview | Longest edge up to 1,800 pixels |
| PNG export and retained room dimensions | Longest edge up to 8,192 pixels, approximately 16 megapixels at most |
| Saved design | Up to 128 plant instances |
| Library | Up to 100 designs and 96 MiB of retained room images |
| One retained room | Up to 32 MiB |

Available browser storage and working memory can be smaller. The editor can still export a PNG if the browser can decode the image and allocate the canvas.

## Recovery

- **Storage blocked or full.** Leave the photo unchecked, try a smaller image or download a PNG. A failed transaction leaves the saved designs unchanged. Keep the current canvas open while retrying.
- **Unavailable cutout or background.** Retry first. **Open working copy** uses available layers and a plain background if needed. Save a new design to keep the repair. The original is preserved.
- **Unsupported design.** Leave it in the library and open it with a compatible version of FloraView. The current editor disables actions on that record. No conversion runs.
- **Another tab changed the design.** Refresh the list and review the latest name and contents before trying again.

See the [storage contract](companion-storage.md#floraview-designs), [cutout credits](../public/images/plant-cutouts/CREDITS.md) and [verification results](../PROGRESS.md#phase-6-verification).
