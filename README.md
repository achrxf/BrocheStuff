# BrocheStuff

Tool sheets for CNC machining. Read the program, check the tools, validate, print one clean A4 page.

| | |
|---|---|
| **Try it** | [Demo](https://achrxf.github.io/BrocheStuff/Demo/), with a made-up workshop |
| **Use it in the browser** | [Web version](https://achrxf.github.io/BrocheStuff/Web/), one file, works offline (Edge or Chrome) |
| **Install it on Windows** | [BrocheStuff-Setup-4.5.1.exe](https://github.com/achrxf/BrocheStuff/raw/main/App/BrocheStuff-Setup-4.5.1.exe), no administrator rights. [Portable version](https://github.com/achrxf/BrocheStuff/raw/main/App/BrocheStuff-Windows.zip) |
| **Update** | Settings › Updates, with [BrocheStuff-Update-4.5.1.neu](https://github.com/achrxf/BrocheStuff/raw/main/App/BrocheStuff-Update-4.5.1.neu) |

French and English, light and dark. Nothing is sent over the internet.

## What it does

- **The tool table works like a spreadsheet.** Type, paste from Excel, drag down, reorder, undo every step. A tool code fills the rest of its line.
- **The preview follows what you type.** The PDF or the Excel beside the table is the one that will be printed.
- **It reads NC programs.** Fanuc, Haas, Heidenhain, Mastercam. The code is on the left, the tools found are on the right. Click a comment to say what it is for, once or for every tool.
- **It checks the sheet.** Empty boxes, the same T with different tools, a holder that doesn't fit the spindle. You choose what is checked, and "it's fine" is remembered.
- **Validation and indexes.** A validated sheet is protected. Every index is kept, can be compared, printed again or brought back.
- **Set up once.** Machines, tools, holders and articles, each from an Excel. An article number fills the top of the sheet.
- **A magazine per machine.** The tools in their T places, and next to them the ones that work on the machine without staying in it.
- **Millimetres and inches, French and English.** Sizes stay as written, and each sheet template has its own language.
- **It finds your tools.** Each tool of the program is matched with your list and with a holder that fits the machine. The match is an assembly of that machine, proposed next time.
- **Templates.** The PDF and the Excel each have theirs, as many as you need, by default, per machine or per sheet. The original design of version 2 can still be chosen.

## Your data

- **Windows:** `Documents\BrocheStuff`. A copy every day, and every 5 minutes when something changed.
- **Browser:** in a folder you choose.
- Data from version 2 opens as it is. A full copy is made first, in `Backups`.

## Version 2

The version with the tool crib, stock, production pages and accounts is kept in [`Archive/2.33`](Archive/2.33), with its source at commit [`d7441ab`](https://github.com/achrxf/BrocheStuff/tree/d7441ab).

## Building it

```
build/package.sh 4.5.1 path/to/BrocheStuff.exe    # everything in App, Web and Demo
node build/lint.js                                # needs acorn
node tests/1-sheets.js                            # needs playwright; also 2, 3, 4, 6 and 7
```

`src/engine` holds the data, the program reader, the PDF and the Excel. `src/ui` holds the screens. What changed is in [CHANGELOG.md](CHANGELOG.md).

Built with [jsPDF](https://github.com/parallax/jsPDF), [PDF.js](https://github.com/mozilla/pdf.js), [SheetJS](https://sheetjs.com), [Neutralinojs](https://neutralino.js.org) and the [Inter](https://rsms.me/inter/) typeface (SIL OFL 1.1).

---

**En français.** BrocheStuff fait la fiche outils de l'atelier : lire le programme CN, vérifier, valider, imprimer une page A4. [Démo](https://achrxf.github.io/BrocheStuff/Demo/) · [Version web](https://achrxf.github.io/BrocheStuff/Web/) · [Programme Windows](https://github.com/achrxf/BrocheStuff/raw/main/App/BrocheStuff-Setup-4.5.1.exe). Les fiches de la version 2 s'ouvrent telles quelles, après une copie complète.
