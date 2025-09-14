import React, { useState } from 'react';
import { EquipmentShape } from '../utils/equipmentLoader';

interface ShapeSelectorProps {
  currentShape: EquipmentShape;
  onShapeChange: (shape: EquipmentShape) => void;
  onStartDrawing?: () => void;
  isDrawingMode?: boolean;
}

export const ShapeSelector: React.FC<ShapeSelectorProps> = ({
  currentShape,
  onShapeChange,
  onStartDrawing,
  isDrawingMode = false,
}) => {
  const shapes: Array<{ id: EquipmentShape; label: string; icon: string }> = [
    { id: 'rectangle', label: 'Rectangle', icon: '⬜' },
    { id: 'circle', label: 'Circle', icon: '🔵' },
    { id: 'triangle', label: 'Triangle', icon: '🔺' },
    { id: 'hexagon', label: 'Hexagon', icon: '⬡' },
    { id: 'diamond', label: 'Diamond', icon: '🔷' },
    { id: 'ellipse', label: 'Ellipse', icon: '⭕' },
    { id: 'polygon', label: 'Polygon', icon: '⬟' },
    { id: 'freestyle', label: 'Freestyle', icon: '✏️' },
  ];

  return (
    <div className="shape-selector" style={{
      padding: '15px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef',
      marginBottom: '15px',
    }}>
      <div style={{ marginBottom: '10px' }}>
        <span style={{ fontSize: '14px', fontWeight: '600', color: '#495057' }}>
          Equipment Shape:
        </span>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '8px' 
      }}>
      {shapes.map((shape) => (
        <button
          key={shape.id}
          onClick={() => {
            if (shape.id === 'freestyle' && onStartDrawing) {
              onStartDrawing();
            } else {
              onShapeChange(shape.id);
            }
          }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '8px 6px',
            border: currentShape === shape.id ? '2px solid #007bff' : '1px solid #dee2e6',
            borderRadius: '6px',
            background: currentShape === shape.id ? '#e7f3ff' : '#fff',
            cursor: 'pointer',
            fontSize: '10px',
            minHeight: '60px',
            transition: 'all 0.2s',
            justifyContent: 'center',
          }}
          title={shape.label}
        >
          <span style={{ fontSize: '14px', marginBottom: '2px' }}>
            {shape.icon}
          </span>
          <span>{shape.label}</span>
        </button>
      ))}
      </div>

      {isDrawingMode && (
        <div style={{
          alignSelf: 'center',
          marginLeft: '10px',
          fontSize: '12px',
          color: '#28a745',
          fontWeight: '500',
        }}>
          ✏️ Drawing mode active
        </div>
      )}
    </div>
  );
};