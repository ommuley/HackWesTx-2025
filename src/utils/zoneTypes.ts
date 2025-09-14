import { TFW, feetToPixels } from './tfwParser';

export type ZoneType = 
  | 'safety_exclusion'        // Personnel restrictions
  | 'operational_clearance'   // Equipment operational clearances
  | 'pressure_line'          // High-pressure line routing corridors
  | 'evacuation_path'        // Emergency evacuation paths
  | 'environmental_buffer';   // Environmental buffer zones

export interface ZoneSpec {
  type: ZoneType;
  label: string;
  color: string;
  strokeColor: string;
  opacity: number;
  dashPattern?: number[];
  priority: number; // Higher priority zones render on top
  description: string;
}

export interface CustomZoneConfig {
  front: number;  // feet
  rear: number;
  left: number;
  right: number;
}

export interface PlacedZone {
  id: string;
  type: ZoneType;
  equipmentId?: string; // If attached to equipment
  spec: ZoneSpec;
  customConfig?: CustomZoneConfig;
  // For standalone zones
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  points?: number[][]; // For custom shaped zones
}

export const DEFAULT_ZONE_SPECS: Record<ZoneType, ZoneSpec> = {
  safety_exclusion: {
    type: 'safety_exclusion',
    label: 'Safety Exclusion Zone',
    color: '#ff6b6b',
    strokeColor: '#dc3545',
    opacity: 0.3,
    dashPattern: [5, 5],
    priority: 5,
    description: 'Personnel restrictions - no access during operations'
  },
  operational_clearance: {
    type: 'operational_clearance',
    label: 'Operational Clearance',
    color: '#ffd93d',
    strokeColor: '#ffc107',
    opacity: 0.4,
    dashPattern: [10, 5],
    priority: 3,
    description: 'Equipment operational space - required for normal operation'
  },
  pressure_line: {
    type: 'pressure_line',
    label: 'High-Pressure Corridor',
    color: '#ff8c42',
    strokeColor: '#fd7e14',
    opacity: 0.6,
    dashPattern: [3, 3, 1, 3],
    priority: 4,
    description: 'High-pressure line routing - restricted access'
  },
  evacuation_path: {
    type: 'evacuation_path',
    label: 'Evacuation Path',
    color: '#6bcf7f',
    strokeColor: '#28a745',
    opacity: 0.5,
    dashPattern: [8, 4],
    priority: 2,
    description: 'Emergency evacuation routes - keep clear at all times'
  },
  environmental_buffer: {
    type: 'environmental_buffer',
    label: 'Environmental Buffer',
    color: '#74c0fc',
    strokeColor: '#0d6efd',
    opacity: 0.3,
    priority: 1,
    description: 'Environmental protection zone - minimize impact'
  }
};

export function getZoneSpec(type: ZoneType): ZoneSpec {
  return DEFAULT_ZONE_SPECS[type];
}

export function createCustomZoneConfig(
  front: number = 0, 
  rear: number = 0, 
  left: number = 0, 
  right: number = 0
): CustomZoneConfig {
  return { front, rear, left, right };
}

export function convertZoneConfigToPixels(config: CustomZoneConfig, tfw: TFW): CustomZoneConfig {
  return {
    front: feetToPixels(config.front, tfw),
    rear: feetToPixels(config.rear, tfw),
    left: feetToPixels(config.left, tfw),
    right: feetToPixels(config.right, tfw),
  };
}

export function getAllZoneTypes(): ZoneType[] {
  return Object.keys(DEFAULT_ZONE_SPECS) as ZoneType[];
}

export function getZoneDisplayName(type: ZoneType): string {
  return DEFAULT_ZONE_SPECS[type].label;
}

export function getZoneDescription(type: ZoneType): string {
  return DEFAULT_ZONE_SPECS[type].description;
}