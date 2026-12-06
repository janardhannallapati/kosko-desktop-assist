// @vitest-environment jsdom
//
// Kosko 772: seven strong shades (a dark fill drawn with white ink), stored as NAMES like the light seven (726).
import { describe, it, expect } from 'vitest';
import { DOMParser, DOMSerializer } from '@tiptap/pm/model';
import {
  CELL_SHADES, CELL_SHADES_LIGHT, CELL_SHADES_STRONG, cellShade, cellShadeOfColour, isStrongShade, lightShadeOf,
  NOTE_PALETTE, NOTE_SCHEMA_VERSION, schemaVersionNeeded, noteSchema
} from '../src/index.js';

const LIGHT = ['grey', 'red', 'orange', 'yellow', 'green', 'blue', 'purple'];

describe('the fourteen names', () => {
  it('keeps the seven light names first and in their order, then strong-<name> for each', () => {
    expect(CELL_SHADES_LIGHT).toEqual(LIGHT);
    expect(CELL_SHADES_STRONG).toEqual(LIGHT.map((s) => `strong-${s}`));
    expect(CELL_SHADES).toEqual([...LIGHT, ...LIGHT.map((s) => `strong-${s}`)]);
    expect(Object.isFrozen(CELL_SHADES)).toBe(true);
  });

  it('accepts exactly the fourteen, and nothing that only looks like one', () => {
    for (const s of CELL_SHADES) expect(cellShade(s)).toBe(s);
    for (const bad of ['strong-', 'strong', 'Strong-blue', 'strong-teal', 'strong-blue ', 'constructor', '__proto__', 7, null]) {
      expect(cellShade(bad), String(bad)).toBeNull();
    }
  });

  it('says which are strong and what each strong one lightens to', () => {
    expect(isStrongShade('strong-blue')).toBe(true);
    expect(isStrongShade('blue')).toBe(false);
    expect(isStrongShade('strong-teal')).toBe(false);
    expect(lightShadeOf('strong-purple')).toBe('purple');
    expect(lightShadeOf('green')).toBe('green');
    expect(lightShadeOf('nope')).toBeNull();
  });

  it('carries a light-theme value for every name, the export colour', () => {
    expect(Object.keys(NOTE_PALETTE.cellLight)).toEqual(CELL_SHADES);
    for (const s of CELL_SHADES) expect(NOTE_PALETTE.cellLight[s]).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('cellShadeOfColour: a dark fill is a strong shade', () => {
  it('maps Word\'s own header blue to strong blue and its light tint to blue', () => {
    expect(cellShadeOfColour('#4472C4')).toBe('strong-blue');
    expect(cellShadeOfColour('#D9E2F3')).toBe('blue');
  });

  it('round-trips every one of Kosko\'s own fourteen colours exactly', () => {
    for (const s of CELL_SHADES) expect(cellShadeOfColour(NOTE_PALETTE.cellLight[s]), s).toBe(s);
  });

  it('is strong exactly when white reads better than black on the fill', () => {
    expect(cellShadeOfColour('#000000')).toBe('strong-grey');
    expect(cellShadeOfColour('#0e6f7a')).toBe('strong-blue'); // teal: nearest hue is blue
    expect(cellShadeOfColour('rgb(192, 0, 0)')).toBe('strong-red');
    expect(cellShadeOfColour('#375623')).toBe('strong-green');
    // Benign: mid tones that read better with black text stay light.
    expect(cellShadeOfColour('#ffc000')).toBe('yellow');
    expect(cellShadeOfColour('#a6a6a6')).toBe('grey');
    expect(cellShadeOfColour('#8eaadb')).toBe('blue');
  });

  it('still reads near-white and transparent as no shade', () => {
    expect(cellShadeOfColour('#ffffff')).toBeNull();
    expect(cellShadeOfColour('rgba(0,0,0,0)')).toBeNull();
    expect(cellShadeOfColour('transparent')).toBeNull();
  });
});

describe('schema version 4: a strong shade needs a reader that knows it', () => {
  const cell = (background) => ({ type: 'tableCell', attrs: { background }, content: [{ type: 'paragraph' }] });
  const doc = (...cells) => ({ type: 'doc', content: [{ type: 'table', content: [{ type: 'tableRow', content: cells }] }] });

  it('is version 4', () => expect(NOTE_SCHEMA_VERSION).toBe(4));

  it('needs 4 for any strong cell, header cells included, and 2 for light shades only', () => {
    expect(schemaVersionNeeded(doc(cell('blue')))).toBe(2);
    expect(schemaVersionNeeded(doc(cell('blue'), cell('strong-blue')))).toBe(4);
    expect(schemaVersionNeeded(doc({ type: 'tableHeader', attrs: { background: 'strong-grey' }, content: [{ type: 'paragraph' }] }))).toBe(4);
    // A value no reader draws is not a reason to refuse a version-3 client: it stays at 0.5.0's 2.
    expect(schemaVersionNeeded(doc(cell('strong-teal')))).toBe(2);
  });
});

describe('the schema keeps a strong shade through HTML and JSON', () => {
  it('parses, stores and renders strong-blue, and drops an unknown name', () => {
    const schema = noteSchema();
    const host = document.createElement('div');
    host.innerHTML = '<table><tr><th data-background="strong-blue"><p>H</p></th><td data-background="strong-teal"><p>x</p></td></tr></table>';
    const node = DOMParser.fromSchema(schema).parse(host);
    const row = node.toJSON().content[0].content[0].content;
    expect(row[0].attrs.background).toBe('strong-blue');
    expect(row[1].attrs.background).toBeNull();
    const out = document.createElement('div');
    out.appendChild(DOMSerializer.fromSchema(schema).serializeFragment(node.content));
    expect(out.innerHTML).toContain('data-background="strong-blue"');
  });
});
