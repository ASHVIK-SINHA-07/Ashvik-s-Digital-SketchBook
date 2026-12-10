# SmartByte

SmartByte is a desktop study assistant for taking notes, reviewing flashcards, taking quizzes, and planning focus sessions. It stores your study data locally and uses Gemini for optional AI features.

[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](Documentation/LICENSE)

<img src="assets/logo.png" alt="SmartByte logo" width="150">

## Run SmartByte

If the project's virtual environment is already set up, run this from the project folder on macOS or Linux:

```bash
./.venv/bin/python main.py
```

SmartByte opens in a separate desktop window. Keep the terminal open while the app runs and close the app from its window when you're done.

### First-time setup

Use Python 3.11 or later with Tkinter. Run `python3 -m tkinter` on macOS or Linux, or `py -3 -m tkinter` on Windows, to check that your Python installation can open a Tk window.

Clone the repository and enter its directory:

```bash
git clone https://github.com/ASHVIK-SINHA-07/SmartByte.git
cd SmartByte
```

On macOS or Linux:

```bash
python3 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
./.venv/bin/python main.py
```

On Windows PowerShell:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe main.py
```

### Optional features

- **Gemini.** Copy [`.env.example`](.env.example) to `.env` in the project folder, set `GEMINI_API_KEY`, and restart SmartByte. Leave `GEMINI_MODEL` unset to use the default model, `gemini-flash-latest`. [Google's Gemini API key guide](https://ai.google.dev/gemini-api/docs/api-key)
- **Voice notes.** Install PyAudio using the project's virtual environment, then grant microphone access when prompted. [PyAudio installation instructions](https://people.csail.mit.edu/hubert/pyaudio/#downloads)

## Workspaces

### Notes

- Choose **+ New** to write a note. SmartByte autosaves changes every three seconds. Enter a subject or leave the note **Unfiled**.
- Search note titles, text, subjects, and tags. Use the subject filter to narrow the library.
- Open **Assistant** to summarize or rewrite the current note or selected text. Review the result before applying a rewrite.
- Use **More** to record a voice note, set a reminder for the note, export it to PDF, or delete it.

### Practice

- Select **Study this note** in the editor to open Practice with the current note as the quiz source.
- In **Flashcards**, add cards manually or generate them from the open note with Gemini. Cards are saved locally and linked to the source note. Use the subject filter to narrow the review queue.
- Reveal an answer, then rate it **Again**, **Hard**, **Good**, or **Easy**. Initial review intervals are 10 minutes, 1 day, 3 days, and 7 days. Later ratings adjust the interval. Deleting a note also deletes its cards.
- In **Quiz**, choose **Current note** or **Recent notes** and generate a quiz. Check each answer before moving on. Use **Count as correct** for equivalent wording.

### Planner

- Start, pause, resume, or reset the focus timer. Choose a 25-minute focus preset, a 5- or 15-minute break, or enter a duration. The countdown stays visible across workspaces.
- Set one-time, daily, weekly, or monthly reminders. Monthly reminders skip months without the selected day. Schedules survive restarts, and overdue reminders can run when SmartByte next opens.
- Open **Progress** to see completed focus minutes, card reviews, and quiz accuracy over the past seven days. Breaks are excluded from focus totals.

Use **Dark mode** or **Light mode** in the header to change appearance. SmartByte remembers your choice.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl/Cmd + S | Save the note |
| Ctrl/Cmd + N | Create a note |
| Ctrl/Cmd + F | Search notes |
| Ctrl/Cmd + T | Change theme |
| Ctrl/Cmd + Z or Y | Undo or redo in the note editor |
| Ctrl/Cmd + Q | Close SmartByte |
| F5 | Refresh the current workspace |

## Local data and privacy

- `data/notes.sqlite3` stores notes, flashcards, learning activity, and preferences. `data/reminders.sqlite3` stores reminder schedules. SmartByte upgrades existing SQLite libraries automatically.
- For upgrades from CSV-based versions, back up `data/notes.csv` and `data/stats.json` before updating and restore those files to `data/` before the first launch. SmartByte imports them when it creates the notes database.
- Gemini receives excerpts only after you confirm. Summaries send up to 10,000 characters, rewrites up to 3,000, and flashcards up to 5,000. Quizzes send up to 8,000 characters from the open note or the titles and text of the 50 most recent notes, depending on your choice.
- Voice transcription asks before recording and sends the recording to Google Speech Recognition. Keep your API key and local data out of version control.

## Troubleshooting

- **The app will not start.** Run it from the project folder using the virtual environment's Python. If an import fails, reinstall from [`requirements.txt`](requirements.txt) using the command above. If Tkinter fails to import, use a Python installation that includes Tk support.
- **Gemini returns an error.** Check the API key in `.env`, restart SmartByte after edits, and check whether your key can access the configured model. [Gemini API key guide](https://ai.google.dev/gemini-api/docs/api-key)
- **The note library will not load.** From an activated environment, run `python -m utils.verify_notes_section`. SmartByte writes runtime logs to `logs/app.log`.

## Development

| Path | Purpose |
| --- | --- |
| [`main.py`](main.py) | App entry point and workspace actions |
| [`workspace_views.py`](workspace_views.py) and [`ui_theme.py`](ui_theme.py) | Tkinter layouts and appearance |
| [`config.py`](config.py) | Autosave, logging, and keyboard settings |
| [`ai_utils.py`](ai_utils.py) | Gemini requests |
| [`modules/`](modules/) | Storage, study scheduling, reminders, and speech |
| [`tests/`](tests/) | Automated regression tests |

Run tests from the project folder with the virtual environment activated:

```bash
python -m unittest discover -s tests
```

To include GUI tests, set `SMARTBYTE_GUI_TESTS=1` and run the same command with a display available. The [CI workflow](.github/workflows/tests.yml) runs them on Linux with Xvfb.

## Project information

- **Author.** [Ashvik Sinha](https://github.com/ASHVIK-SINHA-07)
- **Contributing.** See the [contribution guide](Documentation/CONTRIBUTING.md).
- **Support.** [Issues](https://github.com/ASHVIK-SINHA-07/SmartByte/issues), [discussions](https://github.com/ASHVIK-SINHA-07/SmartByte/discussions), and the [project wiki](https://github.com/ASHVIK-SINHA-07/SmartByte/wiki). Please report security issues privately to the author.
- **Roadmap.** Future ideas include cloud sync, a mobile companion, collaboration, calendar integration, custom themes, multilingual support, plugins, a web version, a browser extension, and additional AI features.
- **Release history.** See the [changelog](Documentation/CHANGELOG.md).
- **License.** [MIT](Documentation/LICENSE)

Thanks to the Python community, the Gemini team, and the open-source contributors who helped shape SmartByte.
