// Server only. Turns a photo so a tilted receipt can be read again from another angle.

/** The photo turned by the given angle, as a JPEG. Null when the image library is missing or the image is refused. */
export async function rotated(image: Buffer, degrees: number): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(image, { limitInputPixels: 40_000_000 })
      .rotate(degrees, { background: "#7a7d82" })
      .jpeg({ quality: 86 })
      .toBuffer();
  } catch {
    return null;
  }
}
