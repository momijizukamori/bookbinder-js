// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import { expect, describe, it } from 'vitest';

import { Signatures } from './signatures';

describe('Signatures model', () => {
  it('returns a new Signatures instance', () => {
    const testPages = [];
    const testSigSize = 4;
    const testPerSheet = 8;
    const testDuplexRotate = true;
    const testRightToLeftMode = true;
    const expected = {
      sigsize: 4,
      duplex: false,
      inputpagelist: [],
      per_sheet: 8,
      duplexrotate: true,
      rightToLeftMode: true,
      pagelistdetails: [],
      sheets: 0,
      sigconfig: [],
      signaturepagelists: [],
    };
    const actual = new Signatures(
      testPages,
      testSigSize,
      testPerSheet,
      testDuplexRotate,
      testRightToLeftMode
    );
    expect(actual).toEqual(expected);
  });
  // TODO add tests with actual pages
});

describe('Signatures booklet right-to-left mode', () => {
  it('mirrors front/back page order for per_sheet 4 when rightToLeftMode is true', () => {
    // 1 signature's worth of pages (4 pages per sheet, 1 sheet per signature)
    const pages = [1, 2, 3, 4];
    const sig = new Signatures(pages, 1, 4, false, true);
    sig.createsigconfig();

    // Western (mirror off) order for per_sheet=4 is front:[3,2] back:[1,4] (see constants.js).
    // Mirrored order must be the reverse of each: front:[2,3] back:[4,1].
    const [frontFace, backFace] = sig.pagelistdetails[0];
    expect(frontFace.map((p) => p.info)).toEqual([2, 3]);
    expect(backFace.map((p) => p.info)).toEqual([4, 1]);
  });

  it('leaves front/back page order unchanged when rightToLeftMode is false', () => {
    const pages = [1, 2, 3, 4];
    const sig = new Signatures(pages, 1, 4, false, false);
    sig.createsigconfig();

    const [frontFace, backFace] = sig.pagelistdetails[0];
    expect(frontFace.map((p) => p.info)).toEqual([3, 2]);
    expect(backFace.map((p) => p.info)).toEqual([1, 4]);
  });

  it('leaves front/back page order unchanged when rightToLeftMode is true but per_sheet is not 4', () => {
    const pages = [1, 2, 3, 4, 5, 6, 7, 8];
    const sig = new Signatures(pages, 1, 8, false, true);
    sig.createsigconfig();

    const [frontFace, backFace] = sig.pagelistdetails[0];
    // Western per_sheet=8 order from constants.js: front:[6,3,7,2] back:[8,1,5,4]
    expect(frontFace.map((p) => p.info)).toEqual([6, 3, 7, 2]);
    expect(backFace.map((p) => p.info)).toEqual([8, 1, 5, 4]);
  });

  it('mirrors the rotate config (not back) when duplexrotate and rightToLeftMode are both true', () => {
    const pages = [1, 2, 3, 4];
    const sig = new Signatures(pages, 1, 4, true, true); // duplexrotate=true, rightToLeftMode=true
    sig.createsigconfig();

    // Western rotate order for per_sheet=4 is [4, 1] (see constants.js BOOKLET_LAYOUTS[4].rotate).
    // Mirrored (reversed) order must be [1, 4].
    const [frontFace, backFace] = sig.pagelistdetails[0];
    expect(frontFace.map((p) => p.info)).toEqual([2, 3]);
    expect(backFace.map((p) => p.info)).toEqual([1, 4]);
  });
});
