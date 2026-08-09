// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
import { expect, describe, it } from 'vitest';
import { resolveMarkSlot } from './book';

describe('resolveMarkSlot', () => {
  it('returns flagSlot unchanged when rightToLeftMode is false', () => {
    const positions = [{ isLeftPage: false }, { isLeftPage: true }];
    expect(resolveMarkSlot(positions, 1, false, 4)).toBe(1);
  });

  it('returns flagSlot unchanged when rightToLeftMode is true but perSheet is not 4', () => {
    const positions = [{ isLeftPage: false }, { isLeftPage: true }];
    expect(resolveMarkSlot(positions, 1, true, 8)).toBe(1);
  });

  it('returns the isLeftPage:false slot when rightToLeftMode+Folio and flagSlot points at isLeftPage:true', () => {
    const positions = [{ isLeftPage: false }, { isLeftPage: true }];
    expect(resolveMarkSlot(positions, 1, true, 4)).toBe(0);
  });

  it('returns flagSlot unchanged when rightToLeftMode+Folio and flagSlot already points at isLeftPage:false', () => {
    const positions = [{ isLeftPage: false }, { isLeftPage: true }];
    expect(resolveMarkSlot(positions, 0, true, 4)).toBe(0);
  });
});
