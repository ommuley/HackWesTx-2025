import React from 'react';

export type EquipmentOrientation = 0 | 90 | 180 | 270;

interface OrientationSelectorProps {
  currentOrientation: EquipmentOrientation;
  onOrientationChange: (orientation: EquipmentOrientation) => void;
}

export const OrientationSelector: React.FC<OrientationSelectorProps> = ({
  currentOrientation,
  onOrientationChange,
}) => {
  const orientations: Array<{ value: EquipmentOrientation; label: string; icon: string }> = [
    { value: 0, label: '0°', icon: '⬆️' },
    { value: 90, label: '90°', icon: '➡️' },
    { value: 180, label: '180°', icon: '⬇️' },
    { value: 270, label: '270°', icon: '⬅️' },
  ];

  return (
    <div className="orientation-selector" style={{
      padding: '15px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef',
      marginBottom: '15px',
    }}>
      <div style={{ marginBottom: '10px' }}>
        <span style={{ fontSize: '14px', fontWeight: '600', color: '#495057' }}>
          Equipment Orientation:
        </span>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '8px' 
      }}>
        {orientations.map((orientation) => (
          <button
            key={orientation.value}
            onClick={() => onOrientationChange(orientation.value)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px 6px',
              border: currentOrientation === orientation.value ? '2px solid #007bff' : '1px solid #dee2e6',
              borderRadius: '6px',
              background: currentOrientation === orientation.value ? '#e7f3ff' : '#fff',
              cursor: 'pointer',
              fontSize: '10px',
              minHeight: '60px',
              transition: 'all 0.2s',
              justifyContent: 'center',
            }}
            title={`Rotate to ${orientation.label}`}
          >
            <span style={{ fontSize: '16px', marginBottom: '4px' }}>
              {orientation.icon}
            </span>
            <span style={{ fontWeight: currentOrientation === orientation.value ? '600' : '400' }}>
              {orientation.label}
            </span>
          </button>
        ))}
      </div>

      {/* Auto-align options */}
      <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #dee2e6' }}>
        <div style={{ marginBottom: '8px', fontSize: '12px', color: '#6c757d', fontWeight: '500' }}>
          Auto-Alignment:
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => {
              // Auto-align to nearest cardinal direction
              const angles = [0, 90, 180, 270];
              const nearest = angles.reduce((prev, curr) => 
                Math.abs(curr - currentOrientation) < Math.abs(prev - currentOrientation) ? curr : prev
              ) as EquipmentOrientation;
              onOrientationChange(nearest);
            }}
            style={{
              padding: '6px 12px',
              border: '1px solid #6c757d',
              borderRadius: '4px',
              background: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              color: '#6c757d',
            }}
          >
            📐 Snap to Grid
          </button>
          <button
            onClick={() => onOrientationChange(0)}
            style={{
              padding: '6px 12px',
              border: '1px solid #6c757d',
              borderRadius: '4px',
              background: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              color: '#6c757d',
            }}
          >
            🧭 Reset North
          </button>
        </div>
      </div>
    </div>
  );
};