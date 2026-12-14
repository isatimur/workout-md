// Paper sizes in millimetres, portrait. A5 is the default: a plan sheet needs the room.

export const PAPERS = {
  a5: { w: 148, h: 210, label: 'A5' },
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a5';
