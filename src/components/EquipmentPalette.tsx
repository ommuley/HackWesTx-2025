import React, { useState } from 'react';
import { EquipmentSpec, EquipmentShape, formatEquipmentLabel } from '../utils/equipmentLoader';
import { ShapeSelector } from './ShapeSelector';
import { OrientationSelector, EquipmentOrientation } from './OrientationSelector';
import { SafetyZoneConfigurator } from './SafetyZoneConfigurator';
import { ZoneType, CustomZoneConfig } from '../utils/zoneTypes';

interface EquipmentPaletteProps {
  equipmentSpecs: EquipmentSpec[];
  onAddEquipment: (type: string, shape?: EquipmentShape, orientation?: EquipmentOrientation, zoneConfig?: CustomZoneConfig, activeZones?: Set<ZoneType>) => void;
  onStartFreestyleDrawing?: (equipmentType: string) => void;
}

export const EquipmentPalette: React.FC<EquipmentPaletteProps> = ({
  equipmentSpecs,
  onAddEquipment,
  onStartFreestyleDrawing,
}) => {
  const [selectedShape, setSelectedShape] = useState<EquipmentShape>('rectangle');
  const [selectedOrientation, setSelectedOrientation] = useState<EquipmentOrientation>(0);
  const [selectedEquipmentType, setSelectedEquipmentType] = useState<string | null>(null);
  const [showZoneConfigurator, setShowZoneConfigurator] = useState(false);
  const [zoneConfig, setZoneConfig] = useState<CustomZoneConfig>({ front: 10, rear: 10, left: 5, right: 5 });
  const [activeZoneTypes, setActiveZoneTypes] = useState<Set<ZoneType>>(new Set(['safety_exclusion']));
  const handleShapeChange = (shape: EquipmentShape) => {
    setSelectedShape(shape);
  };

  const handleStartFreestyle = () => {
    if (selectedEquipmentType && onStartFreestyleDrawing) {
      onStartFreestyleDrawing(selectedEquipmentType);
    }
  };

  const handleEquipmentClick = (equipmentType: string) => {
    setSelectedEquipmentType(equipmentType);
    if (selectedShape === 'freestyle') {
      if (onStartFreestyleDrawing) {
        onStartFreestyleDrawing(equipmentType);
      }
    } else {
      onAddEquipment(equipmentType, selectedShape, selectedOrientation, zoneConfig, activeZoneTypes);
    }
  };

  const handleZoneTypeToggle = (zoneType: ZoneType, enabled: boolean) => {
    setActiveZoneTypes(prev => {
      const newSet = new Set(prev);
      if (enabled) {
        newSet.add(zoneType);
      } else {
        newSet.delete(zoneType);
      }
      return newSet;
    });
  };

  return (
    <div className="equipment-palette">
      <h3>Equipment Palette</h3>
      
      <ShapeSelector
        currentShape={selectedShape}
        onShapeChange={handleShapeChange}
        onStartDrawing={handleStartFreestyle}
      />

      <OrientationSelector
        currentOrientation={selectedOrientation}
        onOrientationChange={setSelectedOrientation}
      />

      {/* Safety Zone Configuration */}
      <div style={{
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #e9ecef',
        marginBottom: '15px',
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '10px'
        }}>
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#495057' }}>
            Safety Zones:
          </span>
          <button
            onClick={() => setShowZoneConfigurator(true)}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '500',
            }}
          >
            🛡️ Configure
          </button>
        </div>
        <div style={{ fontSize: '11px', color: '#6c757d' }}>
          Active zones: {Array.from(activeZoneTypes).join(', ') || 'None'}
        </div>
        <div style={{ fontSize: '11px', color: '#6c757d', marginTop: '4px' }}>
          Buffer: {zoneConfig.front}' F, {zoneConfig.rear}' R, {zoneConfig.left}' L, {zoneConfig.right}' R
        </div>
      </div>
      
      <div className="equipment-grid" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '10px' 
      }}>
        {equipmentSpecs.map((spec) => (
          <div
            key={spec.type}
            className="equipment-card"
            style={{
              border: '1px solid #ddd',
              borderRadius: '4px',
              padding: '10px',
              cursor: 'pointer',
              backgroundColor: '#f9f9f9',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e9f7ef';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f9f9f9';
            }}
            onClick={() => handleEquipmentClick(spec.type)}
          >
            <div className="equipment-header" style={{ fontWeight: 'bold', marginBottom: '5px' }}>
              {formatEquipmentLabel(spec.type)}
            </div>
            <div className="equipment-dimensions" style={{ fontSize: '12px', color: '#666' }}>
              {spec.widthFt}' × {spec.heightFt}' ft
            </div>
            <div className="equipment-exclusion" style={{ fontSize: '11px', color: '#888', marginTop: '5px' }}>
              Safety zones: F{spec.exclusionFt.front}' R{spec.exclusionFt.rear}' L{spec.exclusionFt.left}' R{spec.exclusionFt.right}'
            </div>
            <div className="add-button" style={{ 
              marginTop: '8px', 
              textAlign: 'center', 
              fontSize: '12px', 
              color: '#51cf66' 
            }}>
              Click to add ➕
            </div>
          </div>
        ))}
      </div>

      {/* Safety Zone Configurator Modal */}
      <SafetyZoneConfigurator
        isVisible={showZoneConfigurator}
        currentConfig={zoneConfig}
        activeZoneTypes={activeZoneTypes}
        onConfigChange={setZoneConfig}
        onZoneTypeToggle={handleZoneTypeToggle}
        onClose={() => setShowZoneConfigurator(false)}
      />
    </div>
  );
};