import React, { useState } from 'react';
import { ZoneType, CustomZoneConfig, getZoneDisplayName, getZoneDescription, getAllZoneTypes, getZoneSpec } from '../utils/zoneTypes';

interface SafetyZoneConfiguratorProps {
  isVisible: boolean;
  currentConfig: CustomZoneConfig;
  activeZoneTypes: Set<ZoneType>;
  onConfigChange: (config: CustomZoneConfig) => void;
  onZoneTypeToggle: (zoneType: ZoneType, enabled: boolean) => void;
  onClose: () => void;
}

export const SafetyZoneConfigurator: React.FC<SafetyZoneConfiguratorProps> = ({
  isVisible,
  currentConfig,
  activeZoneTypes,
  onConfigChange,
  onZoneTypeToggle,
  onClose,
}) => {
  const [tempConfig, setTempConfig] = useState<CustomZoneConfig>(currentConfig);

  if (!isVisible) return null;

  const handleConfigChange = (direction: keyof CustomZoneConfig, value: string) => {
    const numValue = parseFloat(value) || 0;
    const newConfig = { ...tempConfig, [direction]: numValue };
    setTempConfig(newConfig);
  };

  const handleSave = () => {
    onConfigChange(tempConfig);
    onClose();
  };

  const handleReset = () => {
    const defaultConfig = { front: 10, rear: 10, left: 5, right: 5 };
    setTempConfig(defaultConfig);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1002,
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '25px',
        minWidth: '500px',
        maxWidth: '600px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '25px',
          borderBottom: '1px solid #eee',
          paddingBottom: '15px',
        }}>
          <h3 style={{ margin: 0, color: '#333', fontSize: '18px' }}>
            🛡️ Safety Zone Configuration
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#666',
              padding: '5px',
            }}
          >
            ✕
          </button>
        </div>

        {/* Zone Type Selection */}
        <div style={{ marginBottom: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#555' }}>
            Active Zone Types
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            {getAllZoneTypes().map((zoneType) => {
              const spec = getZoneSpec(zoneType);
              const isActive = activeZoneTypes.has(zoneType);
              
              return (
                <div
                  key={zoneType}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '12px',
                    border: `2px solid ${isActive ? spec.strokeColor : '#e9ecef'}`,
                    borderRadius: '8px',
                    backgroundColor: isActive ? spec.color + '15' : '#f8f9fa',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => onZoneTypeToggle(zoneType, !isActive)}
                >
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={() => onZoneTypeToggle(zoneType, !isActive)}
                    style={{ marginRight: '10px', marginTop: '2px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      fontWeight: '500', 
                      color: isActive ? spec.strokeColor : '#495057',
                      marginBottom: '4px'
                    }}>
                      {getZoneDisplayName(zoneType)}
                    </div>
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#6c757d',
                      lineHeight: '1.4'
                    }}>
                      {getZoneDescription(zoneType)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dimension Configuration */}
        <div style={{ marginBottom: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#555' }}>
            Safety Barrier Dimensions (feet)
          </h4>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '15px',
            marginBottom: '15px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Front Buffer
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={tempConfig.front}
                onChange={(e) => handleConfigChange('front', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Rear Buffer
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={tempConfig.rear}
                onChange={(e) => handleConfigChange('rear', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Left Buffer
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={tempConfig.left}
                onChange={(e) => handleConfigChange('left', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>
                Right Buffer
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={tempConfig.right}
                onChange={(e) => handleConfigChange('right', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          {/* Visual Preview */}
          <div style={{
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            textAlign: 'center',
            border: '1px solid #e9ecef'
          }}>
            <div style={{ fontSize: '12px', color: '#6c757d', marginBottom: '8px' }}>
              Preview: Total zone size
            </div>
            <div style={{ fontSize: '14px', color: '#495057', fontWeight: '500' }}>
              {(tempConfig.front + tempConfig.rear).toFixed(1)}' × {(tempConfig.left + tempConfig.right).toFixed(1)}' buffer
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '10px',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '15px',
          borderTop: '1px solid #eee'
        }}>
          <button
            onClick={handleReset}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 16px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Reset to Defaults
          </button>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onClose}
              style={{
                background: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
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
                borderRadius: '6px',
                padding: '10px 20px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
              }}
            >
              Apply Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};