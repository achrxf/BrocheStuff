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

Older versions: see the [commits](https://github.com/achrxf/BrocheStuff/commits/v2.33.0).
