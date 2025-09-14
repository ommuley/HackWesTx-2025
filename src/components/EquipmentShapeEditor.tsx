import React, { useState, useEffect } from 'react';
import { EquipmentSpec } from '../utils/equipmentLoader';
import { TFW, feetToPixels } from '../utils/tfwParser';

interface EquipmentShapeEditorProps {
  equipmentSpec: EquipmentSpec;
  tfw: TFW;
  onSave: (customSpec: EquipmentSpec) => void;
  onCancel: () => void;
  isVisible: boolean;
}

export const EquipmentShapeEditor: React.FC<EquipmentShapeEditorProps> = ({
  equipmentSpec,
  tfw,
  onSave,
  onCancel,
  isVisible,
}) => {
  const [dimensions, setDimensions] = useState({
    widthFt: equipmentSpec.widthFt,
    heightFt: equipmentSpec.heightFt,
  });

  const [exclusionZones, setExclusionZones] = useState({
    front: equipmentSpec.exclusionFt.front,
    rear: equipmentSpec.exclusionFt.rear,
    left: equipmentSpec.exclusionFt.left,
    right: equipmentSpec.exclusionFt.right,
  });

  useEffect(() => {
    if (isVisible) {
      setDimensions({
        widthFt: equipmentSpec.widthFt,
        heightFt: equipmentSpec.heightFt,
      });
      setExclusionZones({
        front: equipmentSpec.exclusionFt.front,
        rear: equipmentSpec.exclusionFt.rear,
        left: equipmentSpec.exclusionFt.left,
        right: equipmentSpec.exclusionFt.right,
      });
    }
  }, [equipmentSpec, isVisible]);

  const handleSave = () => {
    const customSpec: EquipmentSpec = {
      ...equipmentSpec,
      widthFt: dimensions.widthFt,
      heightFt: dimensions.heightFt,
      widthPx: feetToPixels(dimensions.widthFt, tfw),
      heightPx: feetToPixels(dimensions.heightFt, tfw),
      exclusionFt: {
        front: exclusionZones.front,
        rear: exclusionZones.rear,
        left: exclusionZones.left,
        right: exclusionZones.right,
      },
      exclusionPx: {
        front: feetToPixels(exclusionZones.front, tfw),
        rear: feetToPixels(exclusionZones.rear, tfw),
        left: feetToPixels(exclusionZones.left, tfw),
        right: feetToPixels(exclusionZones.right, tfw),
      },
    };
    onSave(customSpec);
  };

  const resetToDefaults = () => {
    setDimensions({
      widthFt: equipmentSpec.widthFt,
      heightFt: equipmentSpec.heightFt,
    });
    setExclusionZones({
      front: equipmentSpec.exclusionFt.front,
      rear: equipmentSpec.exclusionFt.rear,
      left: equipmentSpec.exclusionFt.left,
      right: equipmentSpec.exclusionFt.right,
    });
  };

  if (!isVisible) return null;

  return (
    <div className="shape-editor-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    }}>
      <div className="shape-editor" style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '20px',
        minWidth: '400px',
        maxWidth: '500px',
        maxHeight: '80vh',
        overflowY: 'auto',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
      }}>
        <div className="editor-header" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          borderBottom: '1px solid #eee',
          paddingBottom: '10px',
        }}>
          <h3 style={{ margin: 0, color: '#333' }}>
            Edit Equipment Shape
          </h3>
          <button
            onClick={onCancel}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              color: '#666',
            }}
          >
            ✕
          </button>
        </div>

        <div className="equipment-type" style={{
          marginBottom: '20px',
          padding: '10px',
          backgroundColor: '#f8f9fa',
          borderRadius: '4px',
        }}>
          <strong>{equipmentSpec.type.replace(/_/g, ' ').toUpperCase()}</strong>
        </div>

        <div className="dimensions-section" style={{ marginBottom: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#555' }}>Equipment Dimensions (feet)</h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Width (ft)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="100"
                value={dimensions.widthFt}
                onChange={(e) => setDimensions(prev => ({
                  ...prev,
                  widthFt: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Length (ft)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="100"
                value={dimensions.heightFt}
                onChange={(e) => setDimensions(prev => ({
                  ...prev,
                  heightFt: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>
        </div>

        <div className="exclusion-section" style={{ marginBottom: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#555' }}>Safety Exclusion Zones (feet)</h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Front
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={exclusionZones.front}
                onChange={(e) => setExclusionZones(prev => ({
                  ...prev,
                  front: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Rear
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={exclusionZones.rear}
                onChange={(e) => setExclusionZones(prev => ({
                  ...prev,
                  rear: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Left
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={exclusionZones.left}
                onChange={(e) => setExclusionZones(prev => ({
                  ...prev,
                  left: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Right
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={exclusionZones.right}
                onChange={(e) => setExclusionZones(prev => ({
                  ...prev,
                  right: parseFloat(e.target.value) || 0
                }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>
        </div>

        <div className="preview-section" style={{ 
          marginBottom: '20px', 
          padding: '15px', 
          backgroundColor: '#f0f8f0', 
          borderRadius: '4px',
          border: '1px solid #d4edda'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#155724' }}>Preview (pixels)</h4>
          <div style={{ fontSize: '12px', color: '#155724' }}>
            <div>Equipment: {Math.round(feetToPixels(dimensions.widthFt, tfw))} × {Math.round(feetToPixels(dimensions.heightFt, tfw))} px</div>
            <div>Total with exclusions: {Math.round(feetToPixels(dimensions.widthFt + exclusionZones.left + exclusionZones.right, tfw))} × {Math.round(feetToPixels(dimensions.heightFt + exclusionZones.front + exclusionZones.rear, tfw))} px</div>
          </div>
        </div>

        <div className="editor-actions" style={{
          display: 'flex',
          gap: '10px',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <button
            onClick={resetToDefaults}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '8px 16px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Reset to Defaults
          </button>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onCancel}
              style={{
                background: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};