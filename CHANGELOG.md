# 4.5.1 (26 December 2026)

**New**
- Templates, PDF and Excel: the phases have their own group in "Top and bottom", with three switches: phase numbers in the box at the top, the line where each phase starts, the machine beside the phase.

# 4.5.0 (26 December 2026)

**New**
- Phases are made in the bar above the tools: "+ Phase", then Enter for each one (20, 30, 40…), or "20, 30, 40" at once.
- Drag a phase onto the line where it starts. Drag it again, from its chip or from the table, to move it. A dashed chip is not placed yet.
- Click a phase to change its name: the table, the PDF and the Excel follow.
- What the chip says is what the sheet says: PHASE 20 · M5, with the short name of the machine.
- A sheet with a single phase shows it on its first line.

**Better**
- The Phase box in the header is gone, and phases are no longer written inside the table.
- The menu of a phase: name, line, machine, delete.
- Sheets already validated print exactly as they were signed.

**Fixed**
- A phase name with a space ("20 Phases", "30 RETOURNEMENT") was read as two phases.
- Moving a phase to another machine no longer takes the others with it.

# 4.4.1 (26 December 2026)

**New**
- Phases start at 20, then 30, 40… A phase put before 20 is 15. A number you type or that is in the program name is kept.
- "Split its phases" in the menu of a phase written "20, 30": each one goes where its program starts.
- The phase is printed at the top of the sheet (not when it is empty).
- Checking warns when a T number is another tool in the magazine of the machine, and when a tool type has no translation for the language of the sheet.
- The magazine shows a holder that doesn't fit the taper of the machine and refuses a place above its capacity.
- Settings: language of the sheets (PDF and Excel together), assembly numbers on or off (off by default).
- The search shows the machine and the T number of a tool.
- A file with codes and no T number asks if it is your tool list.

**Better**
- Few tools on the sheet: the small print is bigger and there is more room to sign. A full page keeps the low strip.
- Reading: face mills and shoulder mills, thread of a tap (M10X1.5, 1/4-20 UNC), "4 FL", code of the tool, .3125 no longer rounded.
- 1/2, 3/8, 5/16 typed in Ø are read as inches, with a way back.
- Reopening clears the approval, keeps the reason and every validated version.
- The name, reference, material and author of an article are said once for its sheets on several machines.
- The operation columns: one switch for the screen and the sheet.
- Choosing a PDF template takes the Excel one of the same name.
- The file name says the language when it isn't the one of the app.

**Fixed**
- A new phase could give the first tool the wrong phase when the sheet said "10, 20".
- The second program read into a sheet is added to its programs.
- Machine name printed twice, dots at the end of the magazine lines, titles hidden under the first phase, cut Ø and R in the program window.

# 4.4.0 (25 December 2026)

Eight things asked for after the first real use.

## New
- The tool types have their own language, separate from the language of the app: Settings › General, or straight in the review of an imported list. A list already read in the other language is changed in one click, and can be undone
- Each template has a language: a sheet can be printed in French when the app and the tools are in English, or the other way round. PDF and Excel each have theirs. Your own words can be given a translation in “My tool types”
- Inches next to millimetres. 1/2", 0.5" or .5 in are kept as written, on the tools, the sheets, the imported lists and the programs (G20). 0.5" and 12.7 count as the same size. A template prints inch tools in inches, in mm or both. Tools an earlier version turned into mm can go back to inches in one click
- Inserts. With the code of an insert, the line stays the cutter: type, Ø and radius are not touched. On an empty line the app asks which cutter carries it, and remembers
- Each machine has its magazine: the tools in their T places, the free places, and next to them the tools that work on the machine without staying in it. Fill it by hand, from a sheet or from an Excel. The assemblies left the library, they live there
- The list of holders can be switched off (Settings › General). The holder is then written freely, and a tool can be set up without one. Switched on again, it offers the holders found on the sheets
- Phases on several machines: a bar shows every phase of the article and its machine. Changing the machine moves the lines of that phase to that machine’s sheet, both ways. When programs are read together, each can have its own machine

## Better
- The bottom of the PDF is less than half as high: 24 tools on a page instead of 22, and it grows only with the notes. The Excel follows
- The same tool named in French on one line and in English on another is no longer a difference
- Changing a T number on one sheet no longer changes the number of the tool on the machine

## Fixed
- A suggestion under the table could vanish because of an earlier click

# 4.3.1 (25 December 2026)

Found on a real Windows PC.

- After an update, the window comes back in front instead of staying in the task bar
- A machine with only a short name showed it twice

# 4.3.0 (25 December 2026)

Tested by 460 simulated users, then read line by line three times.

## New
- Reading several programs: “One phase per program”. Ticked by itself when the names say so (OP10, OP20), and it remembers your choice
- “New phase” on a machine that already has the sheet: the line of the new phase is ready under the last tool

## Fixed
- Reading another program into a sheet could copy the name of a phase on a new line
- The phases, the phase of the sheet and its programs were lost when a PDF or an Excel of BrocheStuff was read again
- After printing, a full-size picture of the page stayed under the app and made the window slide. Printing twice quickly could give a blank page
- A phase written on an empty last line was lost when validating
- A click beside a form, or Escape, threw away what was typed: it asks first
- A tool or a holder that changes its name: its assemblies follow
- A sheet taken back from the bin after its machine was deleted had no machine
- The counter of tools disappeared after changing the index
- The labels of the header boxes were cramped with all of them on
- Excel: the name of the program is no longer repeated on every line when the phase is written above
- A phase with no tool yet is not printed

# 4.2.0 (25 December 2026)

## Phases
- Where a phase starts is written in the line between two tools, not in a row of its own. Point at the line, left end, and click “+ Phase”, or right-click a tool. The next number is proposed, any text works
- The PDF shows it in the same line. A tool already printed in an earlier phase is not repeated: it is named beside the phase (“PHASE 20 + T05, T08”). A page that starts in the middle of a phase says so
- Excel cannot write in a border: the phase gets a slim band above its first tool
- The mark stays in place when tools are moved, deleted, sorted or read again from a program. Sorting works inside each phase
- One phase per program, in one click (menu of the table)
- Joining the sheets of two phases marks where each one starts, and no longer writes the phase in the operations
- The phase at the top of the sheet follows

## The sheet
- Smaller text and a smaller header. Text size in the template: small, normal, large

# 4.1.0 (25 December 2026)

A better printed sheet, and menus that behave.

## The sheet
- Bigger, bolder tool numbers, diameters and lengths. The text grows when there are few tools
- Colours that also work on a black and white printer: dark red, dark green, dark grey. Validated is a full badge with a tick, not validated an empty dashed one, so nothing depends on the colour
- A small drawing of each tool next to its type, when there is room (Templates, Look)
- The lines close up a little when that saves a page, and the last page never holds one tool alone
- A length to measure is a box to write in, in the PDF and in Excel
- Notes and signatures in one frame, with room to sign
- The article, its index and the page number at the bottom of every sheet of more than one page

## Menus
- All the menus redrawn: icons and text lined up, a tick on the right, calmer colours, arrows, first letters, and a search in the long ones
- Every list of choices opens the same menu instead of the one of Windows
- Suggestions come only while typing, and never choose by themselves

## Fixed
- Stray lines and crooked text in the menus (since 4.0)
- A menu could close by itself when the page was still scrolling
- On a window under 1180 px, the page did not use the whole width and the side panel hid part of the sheet
- Phone: set-up page, titles and buttons

# 4.0.0 (25 December 2026)

Set everything up once, then only make sheets.

## New
- Set-up page: machines, tools, holders, articles and templates, step by step, each with its Excel import
- Articles: their number fills the top of the sheet (designation, reference, index, material). The page shows which articles have no sheet yet
- Templates for the PDF and for Excel, separate, as many as needed: columns, titles, order, text style, top and bottom, look, with a live preview. One is the default, a machine can have its own, a sheet can choose another
- Set up the tools: after a program, each T is matched with the machine's assemblies, or with a tool of the list and a holder that fits the machine's taper. Sure matches are accepted together
- Assemblies belong to a machine. A code typed on another machine makes that machine's own copy. Shared assemblies are still possible (Settings, Sheets)
- Holders have their own page

## Better
- A validated sheet keeps the templates it was signed with
- The sheet shows every column its two templates print; the settings are all in one place
- Escape closes the window on top every time

## Fixed
- The phase time and the article time were never printed since 3.0

The earlier column layouts became templates. Sheets validated before keep their look. A copy is made at the first start.

# 3.3.0 (25 December 2026)

Simpler everywhere, and your own words for the tools.

## Your words
- The tool type is free text: no list opens under it any more, and no ready-made names are proposed
- My tool types (Tools, "…" menu): write your own word for each type once. It changes in every tool and in every sheet in progress, and is used for the next lists and programs
- Changing the type of one tool offers to change the others like it

## Simpler
- Sheet: one button reads a program or an Excel; PDF, Excel and history are each in one place only; the percentage is gone
- Tools: import, export and types are in one menu. A tool shows its 8 main values, the rest is under "More details"
- Import: a recognised file goes straight to the list, without the columns step
- Settings: checks are chosen with buttons, the detailed table is folded. Updates and About are one page

# 3.2.0 (25 December 2026)

Start with a clean tool list, before the sheets.

## New
- Start again (Settings, Data): choose what to empty. A full copy is written, read back and compared first; if it can't be made, nothing is deleted. The copy can be brought back from the same page
- Importing a messy tool list: type, Ø, radius or angle, teeth, lengths, neck, shank, insert, tool material and work material are read from each line's reference and label
- A review before anything is saved: what is doubtful is said (two diameters, a code given twice, swapped lengths, unknown Ø), every value can be corrected, and lines left out are listed with the reason
- Tools still to check stay marked in the Tools page, and open one after the other
- Several tools can be added by hand in a row
- The tool list goes to Excel and comes back the same

## Better
- A tool also keeps its reach, neck Ø, shank, material, and the reference and label of your file

# 3.1.0 (25 December 2026)

A second pass over every screen of 3.0.

## Fixed
- Printing: a blank page came out after the sheet and the paper could be set to Letter. Now it prints on A4, one page per page, and sharper (300 dpi)
- Tool table: opening a sheet left the columns squeezed, as if the sidebar were still open. The table now follows its space at all times
- Messages stayed on screen after leaving the page they were about
- Excel: the title touched the logo and the machine name was cut in two lines
- PDF: the machine name was small and on two lines while there was room beside it
- Validated sheet: the line number vanished under the mouse, and undo buttons did nothing
- Small misplacements in menus, windows, the settings table and the program reader

## Better
- The column titles stay in sight while you scroll a long sheet
- The article number joins the top bar once the big one has scrolled away; "Enregistré" shows there too
- Print button in the top bar. Click the preview to see it large, then print or save it
- Sheet details on two even rows, nothing cut
- References like HSK63-SF16-90 stay on one line when there is room, and break cleanly when there isn't
- Reading a program: "One line per operation" or each tool once, and your choice is remembered. When a tool differs from the sheet, it says what the sheet has
- Checks and the compare window show the values themselves: "LS 35 / 42", with their line numbers
- Library grouped by day; crossed-out icons for hidden or unprinted columns

# 3.0.0 (24 December 2026)

BrocheStuff now does one thing: the tool sheet. The interface was rewritten from zero. The parts that worked (program reader, PDF, Excel, checks, data format) were kept and corrected.

## Removed
- Accounts, sign-in, services, profiles and the administration page
- Tool crib stock, stock log, cabinet map, orders and low-stock alerts
- Production page, tool prep page, machine magazines, comments, reports
- The tutorial and the Atelier and Classic looks
- The setup of these things is still in your data file, untouched. Version 2.33 is in `Archive/2.33`.

## New
**Sheets**
- Library with thumbnails or a list, filter, sort, machines on the side, a bin that keeps sheets for 30 days
- Search everything with Ctrl K: sheets, tool codes, assemblies, actions
- Drop a program, an Excel or a PDF anywhere on the window

**Tool table**
- Works like Excel: ranges, copy and paste both ways, drag down, Tab and arrows, compact lines
- Undo and redo for every change, one step at a time
- Suggestions while you type; a tool code or an assembly fills the empty boxes
- Same T again: it offers to copy the data and never does it alone
- Drag lines to move them; select lines for a bar with the actions
- Columns take the width their content needs
- With a program selected, new tools go to the end of that program

**Panel on the right**
- Preview of the real PDF or Excel, updated as you type
- Columns: show, print, rename, move, add, save as a template, apply to the other sheets
- Check: a list of points with the button that fixes each one, "It's fine", and your own choice of what is checked
- History: every index, what changed, print an old one, bring it back

**Reading a program**
- The code on the left, the tools on the right, linked line by line
- Click a comment: it is the tool, it is the operation, ignore it, or always like this
- Says for each line if the tool is new, already in the sheet or different from it

**Printing**
- New A4 page, easier to read. The original design is one click away, for one sheet or for all.
- Sheets already validated keep the original design

**Safety**
- A full copy of your data before the first start of version 3
- A damaged data file is set aside and never written over

## Fixed on the way
- Paper: when the same T had two different tools or two LS, only the first was printed. Now both are.
- History: a change on a repeated T could be missing from the list of changes
- Excel: the operations are read back when a sheet is imported again
- Programs: COUNTERBORE was read as a boring head, COUNTERSINK was not recognised
- "Undo" in a message could act on another sheet than the one it was about

## Tested
- 197 automatic checks: 514 sheets and 498 tools from version 2.33 opened with nothing lost, both designs in PDF and Excel read back, 8 sample programs (one of 150,000 lines), two windows on the same folder, a full disk, a damaged file, installing the update, going back to 2.33
- Every page at six widths in French and English, with nothing sticking out
- About 35,000 random clicks and keys, to find what breaks
- Not tested on a real Windows PC: the Windows part was tested on a simulation of it

Older versions: see the [commits](https://github.com/achrxf/BrocheStuff/commits/d7441ab).
