import { PlacedEquipment } from './collisionDetection';
import { TFW, pixelToCoord, pixelsToFeet } from './tfwParser';
import { formatEquipmentLabel } from './equipmentLoader';

export interface ExportData {
  label: string;
  type: string;
  x_px: number;
  y_px: number;
  x_real: number;
  y_real: number;
  width_ft: number;
  height_ft: number;
  exclusion_front_ft: number;
  exclusion_rear_ft: number;
  exclusion_left_ft: number;
  exclusion_right_ft: number;
}

/**
 * Converts placed equipment to export data format
 */
export function prepareExportData(equipment: PlacedEquipment[], tfw: TFW): ExportData[] {
  return equipment.map(item => {
    const [realX, realY] = pixelToCoord(item.x, item.y, tfw);
    
    return {
      label: formatEquipmentLabel(item.type),
      type: item.type,
      x_px: Math.round(item.x * 100) / 100, // Round to 2 decimal places
      y_px: Math.round(item.y * 100) / 100,
      x_real: Math.round(realX * 100) / 100,
      y_real: Math.round(realY * 100) / 100,
      width_ft: item.spec.widthFt,
      height_ft: item.spec.heightFt,
      exclusion_front_ft: item.spec.exclusionFt.front,
      exclusion_rear_ft: item.spec.exclusionFt.rear,
      exclusion_left_ft: item.spec.exclusionFt.left,
      exclusion_right_ft: item.spec.exclusionFt.right,
    };
  });
}

/**
 * Converts export data to CSV format
 */
export function convertToCSV(data: ExportData[]): string {
  if (data.length === 0) return '';

  const headers = [
    'Label',
    'Type',
    'X (pixels)',
    'Y (pixels)',
    'X (real-world)',
    'Y (real-world)',
    'Width (ft)',
    'Height (ft)',
    'Exclusion Front (ft)',
    'Exclusion Rear (ft)',
    'Exclusion Left (ft)',
    'Exclusion Right (ft)',
  ];

  const csvRows = [
    headers.join(','),
    ...data.map(row => [
      `"${row.label}"`,
      `"${row.type}"`,
      row.x_px,
      row.y_px,
      row.x_real,
      row.y_real,
      row.width_ft,
      row.height_ft,
      row.exclusion_front_ft,
      row.exclusion_rear_ft,
      row.exclusion_left_ft,
      row.exclusion_right_ft,
    ].join(','))
  ];

  return csvRows.join('\n');
}

/**
 * Downloads CSV data as a file
 */
export function downloadCSV(csvContent: string, filename = 'frac_pad_layout.csv'): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Exports placed equipment to CSV file
 */
export function exportEquipmentLayout(equipment: PlacedEquipment[], tfw: TFW, filename?: string): void {
  const exportData = prepareExportData(equipment, tfw);
  const csvContent = convertToCSV(exportData);
  downloadCSV(csvContent, filename);
}