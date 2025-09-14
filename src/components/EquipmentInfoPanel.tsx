import React from 'react';
import { PlacedEquipment } from '../utils/collisionDetection';
import { TFW, pixelToCoord, pixelsToFeet } from '../utils/tfwParser';
import { formatEquipmentLabel } from '../utils/equipmentLoader';

interface EquipmentInfoPanelProps {
  selectedEquipment: PlacedEquipment | null;
  tfw: TFW | null;
  onRemoveEquipment: (id: string) => void;
  placedEquipment: PlacedEquipment[];
}

export const EquipmentInfoPanel: React.FC<EquipmentInfoPanelProps> = ({
  selectedEquipment,
  tfw,
  onRemoveEquipment,
  placedEquipment,
}) => {
  if (!selectedEquipment) {
    return (
      <div className="equipment-info-panel" style={{ 
        border: '1px solid #ddd', 
        borderRadius: '4px', 
        padding: '15px',
        minHeight: '200px',
        backgroundColor: '#f9f9f9'
      }}>
        <h3>Equipment Info</h3>
        <p style={{ color: '#666', fontStyle: 'italic' }}>
          Click on a piece of equipment to see details
        </p>
        <div style={{ marginTop: '20px', color: '#666', fontSize: '14px' }}>
          <div>Total equipment placed: {placedEquipment.length}</div>
        </div>
      </div>
    );
  }

  const { spec } = selectedEquipment;
  const realCoords = tfw ? pixelToCoord(selectedEquipment.x, selectedEquipment.y, tfw) : null;

  return (
    <div className="equipment-info-panel" style={{ 
      border: '1px solid #ddd', 
      borderRadius: '4px', 
      padding: '15px',
      minHeight: '200px',
      backgroundColor: '#fff'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>{formatEquipmentLabel(selectedEquipment.type)}</h3>
        <button
          onClick={() => onRemoveEquipment(selectedEquipment.id)}
          style={{
            background: '#ff6b6b',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '5px 10px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Remove
        </button>
      </div>

      <div className="equipment-details">
        <div className="detail-section" style={{ marginBottom: '15px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>Position</h4>
          <div style={{ fontSize: '12px', color: '#666' }}>
            <div>Pixel: ({Math.round(selectedEquipment.x)}, {Math.round(selectedEquipment.y)})</div>
            {realCoords && (
              <div>Real-world: ({realCoords[0].toFixed(2)}, {realCoords[1].toFixed(2)})</div>
            )}
          </div>
        </div>

        <div className="detail-section" style={{ marginBottom: '15px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>Dimensions</h4>
          <div style={{ fontSize: '12px', color: '#666' }}>
            <div>Equipment: {spec.widthFt}' × {spec.heightFt}' ft</div>
            <div>Pixels: {Math.round(spec.widthPx)} × {Math.round(spec.heightPx)} px</div>
          </div>
        </div>

        <div className="detail-section" style={{ marginBottom: '15px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>Safety Exclusion Zone</h4>
          <div style={{ fontSize: '12px', color: '#666' }}>
            <div>Front: {spec.exclusionFt.front}' ({Math.round(spec.exclusionPx.front)} px)</div>
            <div>Rear: {spec.exclusionFt.rear}' ({Math.round(spec.exclusionPx.rear)} px)</div>
            <div>Left: {spec.exclusionFt.left}' ({Math.round(spec.exclusionPx.left)} px)</div>
            <div>Right: {spec.exclusionFt.right}' ({Math.round(spec.exclusionPx.right)} px)</div>
          </div>
        </div>

        {tfw && (
          <div className="detail-section">
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>Scale Info</h4>
            <div style={{ fontSize: '12px', color: '#666' }}>
              <div>1 pixel = {Math.abs(tfw.A).toFixed(6)} map units</div>
              <div>1 foot ≈ {Math.round(1 / Math.sqrt(Math.abs(tfw.A * tfw.E)))} pixels</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};