# akame-judges-you

A tiny Akame who lives on your desktop, watches your terminal, and insults you every time something fails.

![A terminal where node server.js keeps crashing while Akame comments on it](docs/demo.gif)

She is about 400 lines of code in four files. No game engine, no AI, and no image files: she is drawn with code, 60 times a second.

## Run her

You need **Windows 10 or 11** and [Node.js](https://nodejs.org) 18 or newer.

1. Get the code:
   ```
   git clone https://github.com/Xevrane/akame-judges-you.git
   ```
   Or click **Code → Download ZIP** and unpack it.
2. Double-click **`Start Akame.cmd`**.

The first start installs one package and builds her window, so give it a moment. After that, a terminal opens and she shows up in the corner of your screen.

Try this in that terminal:

```
node server.js
```

It crashes. That is on purpose. She will have something to say. The mistake is on the last line of `demo/server.js`: change `'akame'` to `'xevrane'` and run it again.

**To use her on your own project,** drag your project folder onto `Start Akame.cmd`.

## What sets her off

| You do this | She does this |
| --- | --- |
| A command fails | Insults you, and keeps count |
| You forget a bracket in a Node file | Leans in to tell you |
| Five fails in a row | Gets angry |
| Three or more fails, then it works | Gives you the only compliment she knows |
| `git push` | Hangs from the ceiling |
| You name a file something like `final_v2_REAL` | Asks who hurt you |
| You keep failing between midnight and 5 a.m. | Comments on your life choices |
| You drag her far away | "No." |

![Nine of her moves, from leaning in to hanging from the ceiling](docs/moves.png)

## Controls

| Keys | What happens |
| --- | --- |
| `Ctrl` + `Alt` + `1` to `9` | Play one of her lines |
| `Ctrl` + `Alt` + `0` | Hide or show her |
| `Ctrl` + `Alt` + `Q` | Quit, after one last line. Press it twice to skip the line. |

You can also drag her with the mouse, or right-click her and pick **Quit (for real)**. She leaves on her own when you close her terminal.

## How it works

```mermaid
flowchart LR
  A["Ears<br/>hook.ps1"] -->|"events.log"| B["Brain<br/>akame.js"]
  C["Body<br/>mascot.js"] -->|"drawing"| B
  B -->|"pictures"| D["Window<br/>window.cs"]
  D -->|"mouse and keys"| B
```

| File | Job |
| --- | --- |
| `hook.ps1` | **Ears.** After every command, PowerShell runs its `prompt` function. This one also writes down the command and whether it worked. |
| `akame.js` | **Brain.** Reads those lines, counts your fails, picks a line, and moves her with springs. |
| `mascot.js` | **Body.** Draws her from curves. Her moods only change the eyelids, eyes, brows and mouth. |
| `window.cs` | **Window.** A see-through window that stays on top. It shows each picture and reports the mouse and hotkeys. |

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

She has no network code, so nothing leaves your PC. She only sees commands typed in the terminal she opened, and new file names in the folder you gave her.

Those commands, and the folder they ran in, are saved as plain text in `events.log`, next to the app. The file is cleared every time she starts and is never committed to Git.

## If something is wrong

- **She does not show up.** Run `node akame.js` in this folder and read the error.
- **"Ctrl+Alt+1 is used by another program."** Another app owns that shortcut. Everything else still works.
- **Your antivirus complains.** `AkameWindow.exe` is built on your own PC from `window.cs`, so it has no signature. You can read all of it before you run it.
- **You want to rebuild her window.** Delete `AkameWindow.exe` and run `npm run build`.

## Credits

- Akame is from *Akame ga Kill!* by Takahiro and Tetsuya Tashiro. This is a free fan project and is not connected to them.
- The font is [Inter](https://rsms.me/inter/), under the [SIL Open Font License](fonts/OFL.txt).
- Drawing uses [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas).

The code is under the [MIT License](LICENSE). That covers the code only, not the Akame character.

Made by [Xevrane](https://github.com/Xevrane).
