// Press clippings render as halftone scraps in Feats only when scans exist.
// TODO(chanitha): add scans to public/images/press/ and list them here, then run `pnpm assets:process`.
// Never fake press: leave this empty until real clippings exist.
export type PressClip = { file: string; outlet: string; alt: string };

export const press: PressClip[] = [];
