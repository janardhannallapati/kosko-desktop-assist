// The colour values the schema and the converter need.
//
// Kosko's design tokens (design/tokens.json, generated into lib/design-tokens.js) are the design source.
// This package cannot read that generated file, so it carries these values, and Kosko's
// lib/__tests__/note-palette-parity.test.js fails if any of them differs from the tokens.
export const NOTE_PALETTE = Object.freeze({
  // The light-theme shade of each note text colour: the fallback inside `var(--note-fg-*, <shade>)`.
  textLight: Object.freeze({
    'note-fg-red': '#b91c1c',
    'note-fg-orange': '#c2410c',
    'note-fg-green': '#15803d',
    'note-fg-blue': '#2563eb',
    'note-fg-purple': '#7c3aed',
    'note-fg-grey': '#4b5563'
  }),
  // The light-theme value of each table cell shade (`--cell-*`, Kosko 726). Kosko's Evernote export writes
  // these as a cell's `background-color`, and the converter reads exactly these back as the shade's name.
  cellLight: Object.freeze({
    grey: '#f4f4f5',
    red: '#fef2f2',
    orange: '#fef2ea',
    yellow: '#fcf4db',
    green: '#e7f9ed',
    blue: '#eff5fe',
    purple: '#f6f3fe',
    // The strong shades (Kosko 772): dark fills, each measured with white ink at 4.5:1 or better.
    'strong-grey': '#3f3f46',
    'strong-red': '#b42323',
    'strong-orange': '#a83f0f',
    'strong-yellow': '#7c5a06',
    'strong-green': '#18703f',
    'strong-blue': '#1f4f8f',
    'strong-purple': '#6631c4'
  }),
  // The highlight an imported `--en-highlight` gets when Evernote did not say which colour.
  highlightImportDefault: 'yellow'
});
