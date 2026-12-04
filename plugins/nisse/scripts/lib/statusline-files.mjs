// Files that make up the installed status line, relative to scripts/ (source)
// and to the install folder (destination). Shared so statusline-setup.mjs and
// session-start.mjs never drift apart on which files to copy.
export const STATUSLINE_FILES = ['statusline.mjs', 'lib/jul.mjs', 'lib/snow.mjs']
