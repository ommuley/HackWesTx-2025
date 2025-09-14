import { EquipmentSpec } from './equipmentLoader';

export interface PlacedEquipment {
  id: string;
  type: string;
  x: number; // pixel coordinates
  y: number;
  spec: EquipmentSpec;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Gets the bounding box for equipment including its exclusion zone
 */
export function getEquipmentBoundingBox(equipment: PlacedEquipment, includeExclusion = false): BoundingBox {
  const { x, y, spec } = equipment;
  
  if (!includeExclusion) {
    return {
      x: x - spec.widthPx / 2,
      y: y - spec.heightPx / 2,
      width: spec.widthPx,
      height: spec.heightPx,
    };
  }

  // Include exclusion zone
  const left = x - spec.widthPx / 2 - spec.exclusionPx.left;
  const right = x + spec.widthPx / 2 + spec.exclusionPx.right;
  const top = y - spec.heightPx / 2 - spec.exclusionPx.front;
  const bottom = y + spec.heightPx / 2 + spec.exclusionPx.rear;

  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
}

/**
 * Checks if two bounding boxes overlap
 */
export function boundingBoxesOverlap(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box1.x + box1.width <= box2.x ||
    box2.x + box2.width <= box1.x ||
    box1.y + box1.height <= box2.y ||
    box2.y + box2.height <= box1.y
  );
}

/**
 * Checks for collisions between a piece of equipment and all others
 * Returns array of equipment IDs that collide
 */
export function checkCollisions(
  equipment: PlacedEquipment,
  allEquipment: PlacedEquipment[],
  includeExclusion = true
): string[] {
  const collisions: string[] = [];
  const equipmentBox = getEquipmentBoundingBox(equipment, includeExclusion);

  for (const other of allEquipment) {
    if (other.id === equipment.id) continue;

    const otherBox = getEquipmentBoundingBox(other, includeExclusion);
    
    if (boundingBoxesOverlap(equipmentBox, otherBox)) {
      collisions.push(other.id);
    }
  }

  return collisions;
}

/**
 * Gets all collision pairs in the equipment layout
 */
export function getAllCollisions(allEquipment: PlacedEquipment[], includeExclusion = true): Array<[string, string]> {
  const collisions: Array<[string, string]> = [];
  const processed = new Set<string>();

  for (const equipment of allEquipment) {
    const equipmentCollisions = checkCollisions(equipment, allEquipment, includeExclusion);
    
    for (const collidingId of equipmentCollisions) {
      const pairKey = [equipment.id, collidingId].sort().join('-');
      if (!processed.has(pairKey)) {
        collisions.push([equipment.id, collidingId]);
        processed.add(pairKey);
      }
    }
  }

  return collisions;
}

/**
 * Calculates the distance between two pieces of equipment (center to center)
 */
export function calculateDistance(equipment1: PlacedEquipment, equipment2: PlacedEquipment): number {
  const dx = equipment2.x - equipment1.x;
  const dy = equipment2.y - equipment1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculates the minimum safe distance between two pieces of equipment
 * considering their exclusion zones
 */
export function calculateMinSafeDistance(equipment1: PlacedEquipment, equipment2: PlacedEquipment): number {
  const spec1 = equipment1.spec;
  const spec2 = equipment2.spec;
  
  // Calculate the minimum distance based on half-widths, half-heights, and exclusion zones
  const minX = (spec1.widthPx / 2 + spec1.exclusionPx.right) + (spec2.widthPx / 2 + spec2.exclusionPx.left);
  const minY = (spec1.heightPx / 2 + spec1.exclusionPx.rear) + (spec2.heightPx / 2 + spec2.exclusionPx.front);
  
  return Math.sqrt(minX * minX + minY * minY);
}