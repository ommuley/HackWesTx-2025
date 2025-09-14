import { TFW, feetToPixels } from './tfwParser';
import { mergeCustomShapes } from './customShapeManager';

export type EquipmentShape = 'rectangle' | 'circle' | 'triangle' | 'hexagon' | 'diamond' | 'ellipse' | 'polygon' | 'freestyle';

export interface EquipmentSpec {
  type: string;
  shape: EquipmentShape;
  orientation: number; // Rotation angle in degrees
  widthPx: number;
  heightPx: number; // length converted to height for top-down view
  exclusionPx: {
    left: number;
    right: number;
    front: number;
    rear: number;
  };
  // Keep original dimensions for display/export
  widthFt: number;
  heightFt: number;
  exclusionFt: {
    left: number;
    right: number;
    front: number;
    rear: number;
  };
  // For custom shapes
  customPoints?: number[][]; // For polygon and freestyle shapes
}

interface EquipmentSpecsJson {
  equipment: {
    [key: string]: {
      length_ft_range: [number, number];
      width_ft_standard: number;
      height_ft_range: [number, number];
      safety_exclusion_zone: {
        offsets_ft: {
          front_ft: number;
          rear_ft: number;
          left_ft: number;
          right_ft: number;
        };
      };
    };
  };
}

/**
 * Loads and processes equipment specifications, converting dimensions to pixel values
 * @param equipmentSpecs The parsed equipment_specifications.json data
 * @param tfw The TFW transformation data for pixel conversion
 * @returns Array of equipment specifications with pixel dimensions
 */
export function loadEquipmentSpecs(equipmentSpecs: EquipmentSpecsJson, tfw: TFW): EquipmentSpec[] {
  const equipment: EquipmentSpec[] = [];

  for (const [type, spec] of Object.entries(equipmentSpecs.equipment)) {
    // Calculate average length from range
    const lengthFt = (spec.length_ft_range[0] + spec.length_ft_range[1]) / 2;
    const widthFt = spec.width_ft_standard;

    // Get exclusion zones
    const exclusionFt = {
      front: spec.safety_exclusion_zone.offsets_ft.front_ft,
      rear: spec.safety_exclusion_zone.offsets_ft.rear_ft,
      left: spec.safety_exclusion_zone.offsets_ft.left_ft,
      right: spec.safety_exclusion_zone.offsets_ft.right_ft,
    };

    // Convert to pixels
    const widthPx = feetToPixels(widthFt, tfw);
    const heightPx = feetToPixels(lengthFt, tfw); // length becomes height in top-down view
    
    const exclusionPx = {
      front: feetToPixels(exclusionFt.front, tfw),
      rear: feetToPixels(exclusionFt.rear, tfw),
      left: feetToPixels(exclusionFt.left, tfw),
      right: feetToPixels(exclusionFt.right, tfw),
    };

    equipment.push({
      type,
      shape: 'rectangle' as EquipmentShape, // Default shape
      orientation: 0, // Default orientation (North)
      widthPx,
      heightPx,
      exclusionPx,
      widthFt,
      heightFt: lengthFt,
      exclusionFt,
    });
  }

  // Merge with custom shapes from localStorage
  return mergeCustomShapes(equipment);
}

/**
 * Creates a human-readable label for equipment type
 */
export function formatEquipmentLabel(type: string): string {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Gets equipment specifications by type
 */
export function getEquipmentByType(equipmentSpecs: EquipmentSpec[], type: string): EquipmentSpec | undefined {
  return equipmentSpecs.find(spec => spec.type === type);
}