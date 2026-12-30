# akame-judges-you

A tiny Akame who lives on your desktop, watches your terminal, and insults you every time something fails.

![A terminal where node server.js keeps crashing while Akame comments on it](docs/demo.gif)

She is drawn with code, 60 times a second. No game engine, no AI, and no image files.

## Get her

1. Download **`Akame.exe`** from the [latest release](https://github.com/Xevrane/akame-judges-you/releases/latest).
2. Open it. Windows may say "Windows protected your PC", because the app is not signed. Choose **More info**, then **Run anyway**.
3. Pick when she shows up: **all the time**, or **only when something fails**.
4. She appears on your screen. Drag her where you want her, then click **Keep her here**.

You need 64-bit Windows 10 or 11, and nothing else.

![Setup asks when she should show up, then where she should live](docs/setup.png)

Now open cmd, PowerShell or Windows Terminal and break something.

**To change your mind,** open `Akame.exe` again. You can also double-click her icon next to the clock, or search for "Akame" in the Start menu. The same window has **Remove Akame**, which deletes everything she added.

## What sets her off

| You do this | She does this |
| --- | --- |
| A command fails | Insults you, and keeps count |
| You forget a bracket in a Node file | Leans in to tell you |
| Five fails in a row | Gets angry |
| Three or more fails, then it works | Gives you the only compliment she knows |
| `git push` | Hangs from the ceiling |
| You name a file something like `final_v2_REAL` in the folder you work in | Asks who hurt you |
| You keep failing between midnight and 5 a.m. | Comments on your life choices |
| You drag her far away after setup | "No." |

If you picked **only when something fails**, she shows up for errors, and once more when you finally fix it.

![Nine of her moves, from leaning in to hanging from the ceiling](docs/moves.png)

## Controls

| Keys | What happens |
| --- | --- |
| `Ctrl` + `Alt` + `1` to `9` | Play one of her lines |
| `Ctrl` + `Alt` + `0` | Hide or show her |
| `Ctrl` + `Alt` + `Q` | Quit, after one last line. Press it twice to skip the line. |

You can also right-click her and pick **Settings** or **Quit (for real)**. After quitting she is back the next time Windows starts, or when you open `Akame.exe`.

## How it works

```mermaid
flowchart LR
  A["Ears<br/>app/ears.cs"] -->|"what failed"| B["Brain<br/>akame.js"]
  C["Body<br/>mascot.js"] -->|"drawing"| B
  B -->|"pictures"| D["Window<br/>window.cs"]
  D -->|"mouse and keys"| B
```

| File | Job |
| --- | --- |
| `app/ears.cs` | **Ears.** Reads the text in open cmd and PowerShell windows. When a command finishes, it looks for an error message. |
| `akame.js` | **Brain.** Counts your fails, picks a line, and moves her with springs. |
| `mascot.js` | **Body.** Draws her from curves. Her moods only change the eyelids, eyes, brows and mouth. |
| `window.cs` | **Window.** A see-through window that stays on top. It shows each picture and reports the mouse and hotkeys. |
| `app/app.cs` | **App.** The setup, the tray icon, and starting with Windows. |

`Akame.exe` is all of this in one file, together with [Node.js](https://nodejs.org) and the drawing library. That is why it is about 46 MB.

## Run the code from the video

The video builds the small version: four files, about 400 lines, watching one terminal. It is still here, and it is the easiest way to play with the code. You need [Node.js](https://nodejs.org) 18 or newer.

1. Get the code:
   ```
   git clone https://github.com/Xevrane/akame-judges-you.git
   ```
2. Quit the app if it is running, then double-click **`Start Akame.cmd`**. A terminal opens with her in it.
3. Type `node server.js`. It crashes on purpose. To fix it, change `'akame'` to `'xevrane'` on the last line of `demo/server.js`.

Drag a folder onto `Start Akame.cmd` to use your own project. In this version the ears are `hook.ps1`, which runs after every command in that one terminal.

**To build `Akame.exe` yourself:**

```
npm ci
powershell -ExecutionPolicy Bypass -File app/build.ps1
```

## Make her yours

Everything is near the top of `akame.js`:

- **Her lines** are in `L`. Each one is the text plus the name of a move.
- **Her moves** are in `MOVES`. Each one says where she wants to be, and the springs take her there.
- **Her size** is `Z`. Bigger number, bigger Akame.

For example, this adds a new line:

```js
coffee:['That is your fourth coffee.','smug'],
```

Then add its name to the `LATER` list, and she will use it once you have failed more than five times in a row.

## Privacy

She has no network code, so nothing leaves your PC. This is what she can see:

- **The text in your open cmd and PowerShell windows.** She reads it in memory to find errors, and does not save it.
- **New file names** in the folder your terminal is in, but only when she is there all the time.

The app keeps its files in `%LOCALAPPDATA%\AkameJudgesYou`, one shortcut in your Startup folder and one in the Start menu. The version from the video also writes your commands to `events.log` next to the code, and clears that file on every start.

## If something is wrong

- **She misses an error.** She finds errors by their text, in English. She needs the normal prompt, like `C:\code>` or `PS C:\code>`, so themes like Oh My Posh hide your commands from her. She also cannot see into terminals you run as administrator.
- **She is quiet while a server runs.** She judges a command when it ends.
- **A hotkey does nothing.** Another app probably owns it. Everything else still works.
- **Your antivirus complains.** The app is not signed, and it reads terminal text, which is unusual. GitHub builds each release from this code, and you can read all of it or build it yourself.
- **She keeps crashing.** The reason is in `%LOCALAPPDATA%\AkameJudgesYou\errors.txt`. Please open an issue with it.

## Credits

- Akame is from *Akame ga Kill!* by Takahiro and Tetsuya Tashiro. This is a free fan project and is not connected to them.
- The font is [Inter](https://rsms.me/inter/), under the [SIL Open Font License](fonts/OFL.txt).
- Drawing uses [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas). The app also contains [Node.js](https://github.com/nodejs/node/blob/main/LICENSE). Both keep their own licenses.

The code is under the [MIT License](LICENSE). That covers the code only, not the Akame character.

Made by [Xevrane](https://github.com/Xevrane).
