# Central Station & ECG Telemetry
## Biomedical Engineering · Lecture 22

Double-click **Lecture 22.html** to present offline. All illustrations, code and fonts are embedded. Chrome and Edge with hardware acceleration are recommended for the interactive Three.js transmitter. A layered diagram is available automatically when WebGL 2 is unavailable.

## Presenting

Choose **Explore the System** after the opening, or use **Skip intro** to reveal the title immediately. Select any numbered label or glowing point. The upper-left course title returns to the opening.

| Key | Action |
| --- | --- |
| F | Toggle fullscreen |
| Escape | Leave fullscreen, close notes or go back one level |
| Space | Pause or resume |
| R | Replay |
| H | Hospital overview |
| L | Toggle labels |
| N | Toggle presenter notes |

The speech bubble toggles explanations. The two circular arrows reset the simulation. Presenter notes appear on the shared screen.

**Follow One Heartbeat** runs an approximately 25-second guided sequence with pause, replay and exit. The other scenes wait for the presenter.

For a class demonstration, open **Central Monitoring Station**, choose a bed, then **Arrhythmia Analysis**. Select the three analysis modes to demonstrate R peaks, interval measurement and a simulated VF alarm. Open **All patients** to show which bed triggered it. Restore the rhythm and use **Data Storage** to review the event. The printer produces an animated simulated strip inside the lecture.

## Teaching model

- All six channels are synthetic. QRS markers use the synthetic beat schedule. The VF alarm follows the simulation control. This is an illustration of monitoring principles with no validated medical detection algorithm.
- One example premature ventricular beat occurs after 68% of the baseline interval, with a longer following interval. The live rate follows the latest interval. The example calculation shows the selected short interval. Values and shapes are illustrative.
- The calibrated display uses a grid equivalent to 25 mm/s and 10 mm/mV. Projector scaling changes physical size. The other illustrations use schematic time and amplitude scales.
- The radio example illustrates frequency-shift keying and 8-bit voltage coding on slowed time scales. Packet samples are excerpts. The reconstruction shows quantization and an illustrative 0.3-second delay. This diagram does not model a specific commercial protocol.
- The recording timeline recreates past samples from the session’s beat schedule and rhythm changes. It includes simulated sinus rhythm before the session starts. Reset or reload clears the session.

## Academic references

- The [Merck Manual ECG waves diagram](https://www.merckmanuals.com/professional/multimedia/image/electrocardiography-ecg-waves) relates the P, QRS and T features to electrical activity.
- [ECG fundamentals and rhythm analysis](https://www.ncbi.nlm.nih.gov/sites/books/NBK549803/) describes the standard ECG grid.
- [Premature ventricular complexes](https://www.ncbi.nlm.nih.gov/books/NBK547713/) and the [ventricular fibrillation tracing](https://www.ncbi.nlm.nih.gov/books/NBK537120/figure/article-31086.image.f1/) support the rhythm demonstrations.
- The [ISHNE–HRS consensus statement](https://pmc.ncbi.nlm.nih.gov/articles/PMC6931745/) describes ambulatory ECG monitoring and telemetry.

## Local development

Use Node.js 22.12+ or Node.js 24. Dependencies are installed in this workspace. For a fresh checkout run `npm ci` once with internet access.

- `npm run dev` starts Vite. The browser checks expect http://127.0.0.1:5173/ on the local machine.
- `npm run build` checks TypeScript, creates the production site in `dist` and rebuilds `Lecture 22.html`.
- `npm test` runs the Chrome walkthrough against the development server. In PowerShell, set `$env:PORTABLE='yes'` to check the standalone file with the browser offline instead. Screenshots are written under `tests/output`.

The original illustration prompts and source filenames are listed in [artwork.md](artwork.md).
