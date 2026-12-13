declare module "wawoff2" {
  export function decompress(input: Uint8Array): Promise<Uint8Array>;
  export function compress(input: Uint8Array): Promise<Uint8Array>;
}

/** The decoder alone, without the much larger encoder. */
declare module "wawoff2/decompress" {
  export default function decompress(input: Uint8Array): Promise<Uint8Array>;
}
