import React from 'react';

interface FreestyleDrawingModalProps {
  isVisible: boolean;
  hasPoints: boolean;
  onComplete: () => void;
  onCancel: () => void;
}

export const FreestyleDrawingModal: React.FC<FreestyleDrawingModalProps> = ({
  isVisible,
  hasPoints,
  onComplete,
  onCancel,
}) => {
  if (!isVisible) return null;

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
      zIndex: 1001,
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
        textAlign: 'center',
        minWidth: '400px',
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>
          🖊️ Draw Freestyle Shape
        </h3>
        <p style={{ margin: '0 0 25px 0', fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
          Click and drag on the canvas to draw your custom equipment shape.
          <br />
          Draw a complete outline, then click "Complete" to finish.
        </p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <button
            onClick={onComplete}
            disabled={!hasPoints}
            style={{
              background: hasPoints ? '#28a745' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              cursor: hasPoints ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500',
              minWidth: '100px',
            }}
          >
            ✅ Complete
          </button>
          <button
            onClick={onCancel}
            style={{
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              minWidth: '100px',
            }}
          >
            ❌ Cancel
          </button>
        </div>
        {hasPoints && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: '#d4edda',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#155724',
          }}>
            ✅ Shape drawn! Click "Complete" to place equipment.
          </div>
        )}
      </div>
    </div>
  );
};