export interface TFW {
  A: number; // pixel size in the x-direction in map units/pixel
  D: number; // rotation about y-axis
  B: number; // rotation about x-axis
  E: number; // pixel size in the y-direction in map units/pixel (negative value for typical image)
  C: number; // x-coordinate of center of upper left pixel
  F: number; // y-coordinate of center of upper left pixel
}

/**
 * Parses a TFW (World File) using the browser FileReader API
 * TFW format has 6 lines containing the affine transformation parameters
 */
export async function parseTFWFile(file: File): Promise<TFW> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.trim().split('\n').map(line => parseFloat(line.trim()));
        
        if (lines.length !== 6) {
          throw new Error('TFW file must contain exactly 6 lines');
        }
        
        if (lines.some(isNaN)) {
          throw new Error('TFW file contains invalid numeric values');
        }
        
        const tfw: TFW = {
          A: lines[0], // pixel size in x-direction
          D: lines[1], // rotation about y-axis
          B: lines[2], // rotation about x-axis
          E: lines[3], // pixel size in y-direction (negative)
          C: lines[4], // x-coordinate of upper left pixel center
          F: lines[5]  // y-coordinate of upper left pixel center
        };
        
        resolve(tfw);
      } catch (error) {
        reject(new Error(`Failed to parse TFW file: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read TFW file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Converts pixel coordinates to real-world coordinates using TFW transformation
 */
export function pixelToCoord(x: number, y: number, tfw: TFW): [number, number] {
  const realX = tfw.A * x + tfw.B * y + tfw.C;
  const realY = tfw.D * x + tfw.E * y + tfw.F;
  return [realX, realY];
}

/**
 * Converts real-world coordinates to pixel coordinates using inverse TFW transformation
 */
export function coordToPixel(realX: number, realY: number, tfw: TFW): [number, number] {
  // Calculate the determinant for matrix inversion
  const det = tfw.A * tfw.E - tfw.B * tfw.D;
  
  if (Math.abs(det) < 1e-10) {
    throw new Error('TFW transformation matrix is singular (non-invertible)');
  }
  
  // Inverse transformation
  const dx = realX - tfw.C;
  const dy = realY - tfw.F;
  
  const x = (tfw.E * dx - tfw.B * dy) / det;
  const y = (-tfw.D * dx + tfw.A * dy) / det;
  
  return [x, y];
}

/**
 * Converts feet to pixels using the TFW scale
 * Uses the absolute value of pixel size to handle negative scaling
 */
export function feetToPixels(feet: number, tfw: TFW): number {
  // Use the geometric mean of x and y pixel sizes for isotropic scaling
  const pixelSize = Math.sqrt(Math.abs(tfw.A * tfw.E));
  return feet / pixelSize;
}

/**
 * Converts pixels to feet using the TFW scale
 */
export function pixelsToFeet(pixels: number, tfw: TFW): number {
  const pixelSize = Math.sqrt(Math.abs(tfw.A * tfw.E));
  return pixels * pixelSize;
}