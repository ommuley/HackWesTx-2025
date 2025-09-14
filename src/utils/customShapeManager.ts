import { EquipmentSpec } from './equipmentLoader';

const CUSTOM_SHAPES_KEY = 'fracPad_customEquipmentShapes';

export interface CustomShapeMap {
  [equipmentType: string]: EquipmentSpec;
}

/**
 * Saves custom equipment shapes to localStorage
 */
export function saveCustomShapes(customShapes: CustomShapeMap): void {
  try {
    const serialized = JSON.stringify(customShapes);
    localStorage.setItem(CUSTOM_SHAPES_KEY, serialized);
  } catch (error) {
    console.warn('Failed to save custom shapes to localStorage:', error);
  }
}

/**
 * Loads custom equipment shapes from localStorage
 */
export function loadCustomShapes(): CustomShapeMap {
  try {
    const stored = localStorage.getItem(CUSTOM_SHAPES_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn('Failed to load custom shapes from localStorage:', error);
  }
  return {};
}

/**
 * Saves a single custom equipment shape
 */
export function saveCustomShape(equipmentType: string, customSpec: EquipmentSpec): void {
  const existingShapes = loadCustomShapes();
  const updatedShapes = {
    ...existingShapes,
    [equipmentType]: customSpec,
  };
  saveCustomShapes(updatedShapes);
}

/**
 * Gets a custom shape for a specific equipment type
 */
export function getCustomShape(equipmentType: string): EquipmentSpec | null {
  const customShapes = loadCustomShapes();
  return customShapes[equipmentType] || null;
}

/**
 * Removes a custom shape for a specific equipment type
 */
export function removeCustomShape(equipmentType: string): void {
  const existingShapes = loadCustomShapes();
  const { [equipmentType]: removed, ...remainingShapes } = existingShapes;
  saveCustomShapes(remainingShapes);
}

/**
 * Checks if an equipment type has a custom shape
 */
export function hasCustomShape(equipmentType: string): boolean {
  const customShapes = loadCustomShapes();
  return equipmentType in customShapes;
}

/**
 * Merges custom shapes with default equipment specs
 * Custom shapes override default specs
 */
export function mergeCustomShapes(defaultSpecs: EquipmentSpec[]): EquipmentSpec[] {
  const customShapes = loadCustomShapes();
  
  return defaultSpecs.map(spec => {
    const customShape = customShapes[spec.type];
    return customShape || spec;
  });
}

/**
 * Resets all custom shapes (clears localStorage)
 */
export function resetAllCustomShapes(): void {
  try {
    localStorage.removeItem(CUSTOM_SHAPES_KEY);
  } catch (error) {
    console.warn('Failed to reset custom shapes:', error);
  }
}

/**
 * Exports custom shapes as JSON string for backup/sharing
 */
export function exportCustomShapes(): string {
  const customShapes = loadCustomShapes();
  return JSON.stringify(customShapes, null, 2);
}

/**
 * Imports custom shapes from JSON string
 */
export function importCustomShapes(jsonString: string): boolean {
  try {
    const imported = JSON.parse(jsonString);
    
    // Basic validation
    if (typeof imported !== 'object' || imported === null) {
      throw new Error('Invalid format: Expected object');
    }
    
    // Validate each custom shape has required properties
    for (const [type, shape] of Object.entries(imported)) {
      if (!shape || typeof shape !== 'object') {
        throw new Error(`Invalid shape for ${type}`);
      }
      
      const spec = shape as EquipmentSpec;
      if (typeof spec.widthFt !== 'number' || 
          typeof spec.heightFt !== 'number' ||
          !spec.exclusionFt ||
          typeof spec.exclusionFt.front !== 'number') {
        throw new Error(`Invalid shape properties for ${type}`);
      }
    }
    
    saveCustomShapes(imported);
    return true;
  } catch (error) {
    console.error('Failed to import custom shapes:', error);
    return false;
  }
}