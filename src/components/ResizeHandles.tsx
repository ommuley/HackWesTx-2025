import React from 'react';
import { Group, Rect, Circle } from 'react-konva';

interface ResizeHandlesProps {
  x: number;
  y: number;
  width: number;
  height: number;
  onResize: (newWidth: number, newHeight: number) => void;
  onResizeEnd: () => void;
}

export const ResizeHandles: React.FC<ResizeHandlesProps> = ({
  x,
  y,
  width,
  height,
  onResize,
  onResizeEnd,
}) => {
  const handleSize = 8;
  const handleColor = '#007bff';
  const handleStroke = '#fff';

  // Handle positions (8 handles: corners + sides)
  const handles = [
    // Corners
    { id: 'nw', x: x - width/2, y: y - height/2, cursor: 'nw-resize' },
    { id: 'ne', x: x + width/2, y: y - height/2, cursor: 'ne-resize' },
    { id: 'sw', x: x - width/2, y: y + height/2, cursor: 'sw-resize' },
    { id: 'se', x: x + width/2, y: y + height/2, cursor: 'se-resize' },
    // Sides
    { id: 'n', x: x, y: y - height/2, cursor: 'n-resize' },
    { id: 's', x: x, y: y + height/2, cursor: 's-resize' },
    { id: 'w', x: x - width/2, y: y, cursor: 'w-resize' },
    { id: 'e', x: x + width/2, y: y, cursor: 'e-resize' },
  ];

  const handleDragMove = (e: any, handleId: string) => {
    e.cancelBubble = true; // Stop event bubbling to prevent equipment dragging
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    
    if (!pointer) return;

    const centerX = x;
    const centerY = y;
    
    let newWidth = width;
    let newHeight = height;

    switch (handleId) {
      case 'nw':
        newWidth = (centerX - pointer.x) * 2;
        newHeight = (centerY - pointer.y) * 2;
        break;
      case 'ne':
        newWidth = (pointer.x - centerX) * 2;
        newHeight = (centerY - pointer.y) * 2;
        break;
      case 'sw':
        newWidth = (centerX - pointer.x) * 2;
        newHeight = (pointer.y - centerY) * 2;
        break;
      case 'se':
        newWidth = (pointer.x - centerX) * 2;
        newHeight = (pointer.y - centerY) * 2;
        break;
      case 'n':
        newHeight = (centerY - pointer.y) * 2;
        break;
      case 's':
        newHeight = (pointer.y - centerY) * 2;
        break;
      case 'w':
        newWidth = (centerX - pointer.x) * 2;
        break;
      case 'e':
        newWidth = (pointer.x - centerX) * 2;
        break;
    }

    // Minimum dimensions
    newWidth = Math.max(newWidth, 20);
    newHeight = Math.max(newHeight, 20);

    onResize(newWidth, newHeight);
  };

  return (
    <Group>
      {/* Selection outline */}
      <Rect
        x={x - width/2}
        y={y - height/2}
        width={width}
        height={height}
        stroke={handleColor}
        strokeWidth={2}
        dash={[5, 5]}
        fill="transparent"
        listening={false}
      />

      {/* Resize handles */}
      {handles.map((handle) => (
        <Circle
          key={handle.id}
          x={handle.x}
          y={handle.y}
          radius={handleSize / 2}
          fill={handleColor}
          stroke={handleStroke}
          strokeWidth={1}
          draggable={true}
          onDragMove={(e) => handleDragMove(e, handle.id)}
          onDragEnd={onResizeEnd}
          onMouseEnter={(e) => {
            const container = e.target.getStage()?.container();
            if (container) {
              container.style.cursor = handle.cursor;
            }
          }}
          onMouseLeave={(e) => {
            const container = e.target.getStage()?.container();
            if (container) {
              container.style.cursor = 'default';
            }
          }}
        />
      ))}
    </Group>
  );
};