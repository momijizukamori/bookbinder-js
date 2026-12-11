// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import { expect, describe, it } from 'vitest';

import { WackyImposition } from './wacky_imposition';

/**
 * Sheet rows are stored bottom-first. Report them top-first, as a reader sees the upright sheet.
 * Page numbers are 1-based; blank positions are null.
 */
function uprightView(sheet) {
  return [...sheet].reverse().map((row) =>
    row.map((page) => ({
      page: page.isBlank ? null : page.num + 1,
      upright: page.vFlip === false,
    }))
  );
}

describe('WackyImposition model', () => {
  it('returns a new instance of a WackyImposition', () => {
    const testPages = [];
    const testDuplex = true;
    const testFormat = 'standardsig';
    const expected = {
      duplex: true,
      sigconfig: [],
      pagelistdetails: [[]],
      sheets: 0,
    };
    const actual = new WackyImposition(testPages, testDuplex, testFormat);
    console.log(actual);
    expect(actual).toEqual(expected);
  });

  it('places eight numbered pages upright for a long-edge cut-and-fold', () => {
    const pages = [0, 1, 2, 3, 4, 5, 6, 7];
    const imposition = new WackyImposition(pages, true, '4up_cut_fold', true);
    const sheets = imposition.page_4up_cut_fold_builder().sheetMaker(pages.length);

    expect(sheets).toHaveLength(2);
    // Front, top row first: [8, 1] then [6, 3].
    expect(uprightView(sheets[0])).toEqual([
      [
        { page: 8, upright: true },
        { page: 1, upright: true },
      ],
      [
        { page: 6, upright: true },
        { page: 3, upright: true },
      ],
    ]);
    // Back, viewed upright after a long-edge flip: [2, 7] then [4, 5].
    expect(uprightView(sheets[1])).toEqual([
      [
        { page: 2, upright: true },
        { page: 7, upright: true },
      ],
      [
        { page: 4, upright: true },
        { page: 5, upright: true },
      ],
    ]);
  });

  it('counts one sheet and one signature per eight pages, with blanks for the rest', () => {
    const pages = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const imposition = new WackyImposition(pages, true, '4up_cut_fold', true);
    const sheets = imposition.page_4up_cut_fold_builder().sheetMaker(pages.length);
    const secondSignature = sheets.slice(2);

    expect(imposition.sheets).toBe(2);
    expect(imposition.sigconfig).toHaveLength(2);
    expect(imposition.sigconfig).toEqual([1, 1]);

    // Page 9 takes the same opening position page 1 uses: front, top row, right side.
    expect(uprightView(secondSignature[0])[0][1]).toEqual({ page: 9, upright: true });
    expect(secondSignature.flat(2).filter((page) => page.isBlank)).toHaveLength(7);
    expect(uprightView(sheets[0])).toEqual([
      [
        { page: 8, upright: true },
        { page: 1, upright: true },
      ],
      [
        { page: 6, upright: true },
        { page: 3, upright: true },
      ],
    ]);
  });

  it('marks the widthwise cut and the vertical fold in each half distinctly', () => {
    const imposition = new WackyImposition([0, 1, 2, 3, 4, 5, 6, 7], true, '4up_cut_fold', true);
    const lines = imposition.page_4up_cut_fold_builder().lineMaker()({
      gap: [10, 12],
      renderPageSize: [300, 390],
      paperSize: [612, 792],
      isFront: true,
      isPacked: true,
    });
    const cut = lines.find((line) => line.start.y === line.end.y);
    const folds = lines.filter((line) => line.start.x === line.end.x);

    expect(cut).toEqual({
      start: { x: 0, y: 396 },
      end: { x: 612, y: 396 },
      thickness: 0.5,
      opacity: 0.4,
    });
    expect(cut.dashArray).toBeUndefined();
    expect(folds).toEqual([
      {
        start: { x: 306, y: 0 },
        end: { x: 306, y: 396 },
        thickness: 0.25,
        opacity: 0.4,
        dashArray: [2, 5],
      },
      {
        start: { x: 306, y: 396 },
        end: { x: 306, y: 792 },
        thickness: 0.25,
        opacity: 0.4,
        dashArray: [2, 5],
      },
    ]);
  });
});
