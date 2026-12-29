<img src="docs/art/banner.svg" width="100%" alt="Neon Harbor, a loud, living cyberpunk skin for Nextcloud 35">

<p align="center">
<a href="https://github.com/karlitschek/nextcloud-cyberpunk-theme/raw/main/downloads/neon-harbor-safari.zip"><img src="docs/art/get-safari.svg" height="54" alt="Download for Safari"></a>
&nbsp;
<a href="https://github.com/karlitschek/nextcloud-cyberpunk-theme/raw/main/downloads/neon-harbor-chrome.zip"><img src="docs/art/get-chrome.svg" height="54" alt="Download for Chrome"></a>
</p>

**Your files deserve a skyline.** Neon Harbor is a browser extension that drops Nextcloud into a rainy night city. Traffic flies past, a hologram whale swims over the rooftops, buttons throw sparks and every click has a sound. The server stays exactly as it is: nothing to install there, and nobody else sees it.

<p align="center">
<a href="docs/video/neon-harbor-demo.mp4"><img src="docs/video/preview.webp" width="100%" alt="Preview of the demo video: login, dashboard, files and party mode"></a>
<br>
<b><a href="docs/video/neon-harbor-demo.mp4">Watch the 47-second demo with sound</a></b>
</p>

<img src="docs/art/divider.svg" width="100%" alt="">

## Overdrive

| | |
|:--|:--|
| 🌧️ **Living city** | Rain, flying traffic, searchlights and distant lightning behind every app |
| 🐋 **The whale** | A wireframe hologram that takes its time |
| 💥 **Clicks explode** | Sparks and shockwaves, with a combo counter if you get carried away |
| 🤖 **Bit** | A small drone that flies to where you click and has feelings about it |
| 🗑️ **Consequences** | Deleting shakes the screen. Finishing a task throws confetti |
| 🎛️ **A synth inside** | Every sound is generated live. Rapid clicks climb a musical scale |
| 🪩 **Party mode** | Type `party` outside a text field. `Esc` when the neighbours complain |

## Hyperdrive

Overdrive wasn't enough, so the popup goes one further.

<p align="center">
<a href="docs/video/neon-harbor-hyperdrive-demo.mp4"><img src="docs/video/preview-hyperdrive.webp" width="100%" alt="Preview of Hyperdrive: barrel roll, kraken and black hole"></a>
<br>
<b><a href="docs/video/neon-harbor-hyperdrive-demo.mp4">Watch the 69-second Hyperdrive demo with sound</a></b>
</p>

| | |
|:--|:--|
| 🐙 **The kraken** | Lives in the harbour. Sometimes a tentacle comes up and knocks |
| 🕳️ **Black holes** | Deleting opens one. It drags the interface in, then spits it back out |
| 👊 **Shockwaves** | Every click shoves nearby rows, cards and panels out of the way |
| 🚀 **Warp jumps** | Opening an app takes you through hyperspace |
| 🛸 **The swarm** | Four more drones, and Bit now says what it thinks |
| ✨ **Loose runes** | Random symbols fly off your cursor as you type |
| 🏆 **Combo ranks** | Fourteen fast clicks in a row reach Overload |

Click outside any text field and type a secret word:

| Word | What happens |
|:--|:--|
| `flip` | Do a barrel roll |
| `kraken` | You had to ask |
| `whale` | A much closer whale |
| `void` | A black hole under your pointer |
| `jump` | Hyperspace, no destination |
| `party` | Same as in Overdrive, only now with a kraken nearby |

Or press **Surprise me** in the popup. Hyperdrive moves a lot, so if motion makes you queasy, stay in Overdrive or Calm.

## Turn it down

**Intensity** goes from Calm, the plain theme, through Overdrive to Hyperdrive. Typing sounds, animation and the drones also have their own switches.

Sound has three levels:

- **Full** plays everything.
- **Subtle** plays only what tells you something, at under half the loudness: main buttons, switches, sending, uploads, deleting, finished tasks and notifications. No clicks, hovers, typing or thunder.
- **Off** is silent.

## Three palettes

<p align="center">
<img src="docs/art/palette-night.svg" width="32%" alt="Night: hot pink and cyan">
<img src="docs/art/palette-acid.svg" width="32%" alt="Acid: toxic green">
<img src="docs/art/palette-ember.svg" width="32%" alt="Ember: furnace orange">
</p>

Each palette also tunes the synth, so Ember clangs where Acid bleeps.

<img src="docs/art/divider.svg" width="100%" alt="">

## Jack in

### Chrome

1. [Download the Chrome version](https://github.com/karlitschek/nextcloud-cyberpunk-theme/raw/main/downloads/neon-harbor-chrome.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Open your Nextcloud, click the Neon Harbor icon, then **Turn on for this Nextcloud**.

Keep the folder where it is, because Chrome loads the extension from there.

### Safari 26 on macOS

1. [Download the Safari version](https://github.com/karlitschek/nextcloud-cyberpunk-theme/raw/main/downloads/neon-harbor-safari.zip).
2. In Safari's settings, open **Advanced** and turn on **Show features for web developers**.
3. In the **Developer** tab, click **Add Temporary Extension…** and choose the zip.
4. Open your Nextcloud, allow the extension for that site and reload.

Safari removes temporary extensions after 24 hours or when you quit. To keep it, or to run it on iPhone and iPad, wrap it in an app on a Mac with Xcode:

```sh
BUNDLE_ID=your.bundle.id ./tools/package-safari-app.sh
```

Then build and sign the generated project.

<img src="docs/art/divider.svg" width="100%" alt="">

## Gallery

All screenshots show Nextcloud 35.0.4 with invented people and data. Click one for full size.

### Hyperdrive

<table>
<tr>
<td width="50%"><a href="docs/screenshots/hyperdrive/login.jpg"><img src="docs/thumbs/hyperdrive/login.jpg" alt="Login, with company"></a><br><sub>Login, with company</sub></td>
<td width="50%"><a href="docs/screenshots/hyperdrive/dashboard.jpg"><img src="docs/thumbs/hyperdrive/dashboard.jpg" alt="Dashboard in zero gravity"></a><br><sub>Dashboard in zero gravity</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/hyperdrive/kraken.jpg"><img src="docs/thumbs/hyperdrive/kraken.jpg" alt="kraken"></a><br><sub><code>kraken</code></sub></td>
<td width="50%"><a href="docs/screenshots/hyperdrive/barrel-roll.jpg"><img src="docs/thumbs/hyperdrive/barrel-roll.jpg" alt="flip"></a><br><sub><code>flip</code></sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/hyperdrive/black-hole.jpg"><img src="docs/thumbs/hyperdrive/black-hole.jpg" alt="void"></a><br><sub><code>void</code></sub></td>
<td width="50%"><a href="docs/screenshots/hyperdrive/warp-jump.jpg"><img src="docs/thumbs/hyperdrive/warp-jump.jpg" alt="jump"></a><br><sub><code>jump</code></sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/hyperdrive/files.jpg"><img src="docs/thumbs/hyperdrive/files.jpg" alt="Files"></a><br><sub>Files</sub></td>
<td width="50%"><a href="docs/screenshots/hyperdrive/deck.jpg"><img src="docs/thumbs/hyperdrive/deck.jpg" alt="Deck"></a><br><sub>Deck</sub></td>
</tr>
</table>

### Overdrive

<table>
<tr>
<td width="50%"><a href="docs/screenshots/overdrive/login.jpg"><img src="docs/thumbs/overdrive/login.jpg" alt="Login, with the whale passing overhead"></a><br><sub>Login, with the whale passing overhead</sub></td>
<td width="50%"><a href="docs/screenshots/overdrive/dashboard.jpg"><img src="docs/thumbs/overdrive/dashboard.jpg" alt="Dashboard in Night"></a><br><sub>Dashboard in Night</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/overdrive/files.jpg"><img src="docs/thumbs/overdrive/files.jpg" alt="Files"></a><br><sub>Files</sub></td>
<td width="50%"><a href="docs/screenshots/overdrive/files-grid.jpg"><img src="docs/thumbs/overdrive/files-grid.jpg" alt="Files as a grid"></a><br><sub>Files as a grid</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/overdrive/photos.jpg"><img src="docs/thumbs/overdrive/photos.jpg" alt="Photos"></a><br><sub>Photos</sub></td>
<td width="50%"><a href="docs/screenshots/overdrive/calendar.jpg"><img src="docs/thumbs/overdrive/calendar.jpg" alt="Calendar"></a><br><sub>Calendar</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/overdrive/talk.jpg"><img src="docs/thumbs/overdrive/talk.jpg" alt="Talk"></a><br><sub>Talk</sub></td>
<td width="50%"><a href="docs/screenshots/overdrive/dashboard-acid.jpg"><img src="docs/thumbs/overdrive/dashboard-acid.jpg" alt="Dashboard in Acid"></a><br><sub>Dashboard in Acid</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/overdrive/deck-ember.jpg"><img src="docs/thumbs/overdrive/deck-ember.jpg" alt="Deck in Ember"></a><br><sub>Deck in Ember</sub></td>
<td width="50%"><a href="docs/screenshots/overdrive/chrome-popup.jpg"><img src="docs/thumbs/overdrive/chrome-popup.jpg" alt="The controls, here in Chrome"></a><br><sub>The controls, here in Chrome</sub></td>
</tr>
</table>

<details>
<summary><b>20 more in Calm</b></summary>
<br>

<table>
<tr>
<td width="50%"><a href="docs/screenshots/classic/login.jpg"><img src="docs/thumbs/classic/login.jpg" alt="Login"></a><br><sub>Login</sub></td>
<td width="50%"><a href="docs/screenshots/classic/dashboard.jpg"><img src="docs/thumbs/classic/dashboard.jpg" alt="Dashboard"></a><br><sub>Dashboard</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/files.jpg"><img src="docs/thumbs/classic/files.jpg" alt="Files"></a><br><sub>Files</sub></td>
<td width="50%"><a href="docs/screenshots/classic/files-grid.jpg"><img src="docs/thumbs/classic/files-grid.jpg" alt="Files as a grid"></a><br><sub>Files as a grid</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/files-sharing.jpg"><img src="docs/thumbs/classic/files-sharing.jpg" alt="Sharing sidebar"></a><br><sub>Sharing sidebar</sub></td>
<td width="50%"><a href="docs/screenshots/classic/text-editor.jpg"><img src="docs/thumbs/classic/text-editor.jpg" alt="Text editor"></a><br><sub>Text editor</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/photo-viewer.jpg"><img src="docs/thumbs/classic/photo-viewer.jpg" alt="Photo viewer"></a><br><sub>Photo viewer</sub></td>
<td width="50%"><a href="docs/screenshots/classic/photos.jpg"><img src="docs/thumbs/classic/photos.jpg" alt="Photos"></a><br><sub>Photos</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/calendar-week.jpg"><img src="docs/thumbs/classic/calendar-week.jpg" alt="Calendar, week"></a><br><sub>Calendar, week</sub></td>
<td width="50%"><a href="docs/screenshots/classic/calendar-month.jpg"><img src="docs/thumbs/classic/calendar-month.jpg" alt="Calendar, month"></a><br><sub>Calendar, month</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/mail.jpg"><img src="docs/thumbs/classic/mail.jpg" alt="Mail"></a><br><sub>Mail</sub></td>
<td width="50%"><a href="docs/screenshots/classic/talk.jpg"><img src="docs/thumbs/classic/talk.jpg" alt="Talk"></a><br><sub>Talk</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/deck.jpg"><img src="docs/thumbs/classic/deck.jpg" alt="Deck"></a><br><sub>Deck</sub></td>
<td width="50%"><a href="docs/screenshots/classic/contacts.jpg"><img src="docs/thumbs/classic/contacts.jpg" alt="Contacts"></a><br><sub>Contacts</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/notes.jpg"><img src="docs/thumbs/classic/notes.jpg" alt="Notes"></a><br><sub>Notes</sub></td>
<td width="50%"><a href="docs/screenshots/classic/tasks.jpg"><img src="docs/thumbs/classic/tasks.jpg" alt="Tasks"></a><br><sub>Tasks</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/tables.jpg"><img src="docs/thumbs/classic/tables.jpg" alt="Tables"></a><br><sub>Tables</sub></td>
<td width="50%"><a href="docs/screenshots/classic/app-menu.jpg"><img src="docs/thumbs/classic/app-menu.jpg" alt="App menu"></a><br><sub>App menu</sub></td>
</tr>
<tr>
<td width="50%"><a href="docs/screenshots/classic/acid-palette.jpg"><img src="docs/thumbs/classic/acid-palette.jpg" alt="Dashboard in Acid"></a><br><sub>Dashboard in Acid</sub></td>
<td width="50%"><a href="docs/screenshots/classic/ember-palette.jpg"><img src="docs/thumbs/classic/ember-palette.jpg" alt="Talk in Ember"></a><br><sub>Talk in Ember</sub></td>
</tr>
</table>

</details>

<img src="docs/art/divider.svg" width="100%" alt="">

## Under the neon

- **Private.** The extension makes no network requests of its own. Typing sounds check only whether a key makes a character; nothing you type is stored or sent.
- **Only on your Nextcloud.** Chrome asks for access one site at a time. Safari lets you choose the sites, and the theme does nothing on pages that aren't a Nextcloud.
- **Quiet in calls.** Sounds mute and the city pauses during Talk calls.
- **Paces itself.** If your computer can't keep up, the extension drops the heaviest effects by itself.
- **Easy on the eyes.** If your system is set to reduce motion, animation stays off.

Built for Nextcloud 35. Other versions may work, but haven't been tested.

## Hack it

```text
src/styles/      theme.css has the palettes, apps.css the per-app rules, overdrive.css and hyperdrive.css the madness
src/sound.js     the synth and all of its sounds
src/hyper.js     the kraken, black holes, the swarm and the secret words
src/fx.js        the city, the whale, the drone, and what happens on a click
src/settings.js  defaults, and upgrades from older versions
src/content.js   finds Nextcloud and applies your settings
src/popup.*      the controls
safari/ chrome/  the built extensions, ready to load
```

Change something in `src/`, then rebuild both extensions and the downloads. You need only Python 3:

```sh
python3 tools/build.py
```

A new palette is one block of colors in `src/styles/theme.css`, a city from `tools/make_city.py` and a scale in `src/sound.js`. `tools/make_art.py` draws the art on this page.

## License

[MIT](LICENSE). The bundled fonts, [Chakra Petch](src/fonts/ChakraPetch-OFL.txt) and [Exo 2](src/fonts/Exo2-OFL.txt), use the SIL Open Font License.
