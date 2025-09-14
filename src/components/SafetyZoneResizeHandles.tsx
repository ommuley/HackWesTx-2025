import React from 'react';
import { Group, Rect, Circle } from 'react-konva';

interface SafetyZoneResizeHandlesProps {
  x: number;
  y: number;
  equipmentWidth: number;
  equipmentHeight: number;
  safetyZone: {
    front: number;
    rear: number;
    left: number;
    right: number;
  };
  rotation: number;
  onSafetyZoneResize: (front: number, rear: number, left: number, right: number) => void;
}

export const SafetyZoneResizeHandles: React.FC<SafetyZoneResizeHandlesProps> = ({
  x,
  y,
  equipmentWidth,
  equipmentHeight,
  safetyZone,
  rotation,
  onSafetyZoneResize,
}) => {
  const handleSize = 6;
  const handleColor = '#ff6b6b';
  const handleStroke = '#fff';

  // Calculate total safety zone dimensions
  const totalWidth = equipmentWidth + safetyZone.left + safetyZone.right;
  const totalHeight = equipmentHeight + safetyZone.front + safetyZone.rear;

  // Handle positions for safety zone edges (4 handles: front, rear, left, right)
  const handles = [
    { id: 'front', x: x, y: y - totalHeight/2, cursor: 'n-resize' },
    { id: 'rear', x: x, y: y + totalHeight/2, cursor: 's-resize' },
    { id: 'left', x: x - totalWidth/2, y: y, cursor: 'w-resize' },
    { id: 'right', x: x + totalWidth/2, y: y, cursor: 'e-resize' },
  ];

  const handleDragMove = (e: any, handleId: string) => {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    
    if (!pointer) return;

    let newFront = safetyZone.front;
    let newRear = safetyZone.rear;
    let newLeft = safetyZone.left;
    let newRight = safetyZone.right;

    // Calculate distance from equipment center to pointer
    const dx = pointer.x - x;
    const dy = pointer.y - y;

    switch (handleId) {
      case 'front':
        newFront = Math.max(0, Math.abs(dy) - equipmentHeight/2);
        break;
      case 'rear':
        newRear = Math.max(0, Math.abs(dy) - equipmentHeight/2);
        break;
      case 'left':
        newLeft = Math.max(0, Math.abs(dx) - equipmentWidth/2);
        break;
      case 'right':
        newRight = Math.max(0, Math.abs(dx) - equipmentWidth/2);
        break;
    }

    onSafetyZoneResize(newFront, newRear, newLeft, newRight);
  };

  return (
    <Group>
      {/* Safety zone resize handles */}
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
          rotation={rotation}
        />
      ))}

      {/* Safety zone outline for reference */}
      <Rect
        x={x - totalWidth/2}
        y={y - totalHeight/2}
        width={totalWidth}
        height={totalHeight}
        stroke={handleColor}
        strokeWidth={1}
        dash={[3, 3]}
        fill="transparent"
        listening={false}
        offsetX={totalWidth / 2}
        offsetY={totalHeight / 2}
        rotation={rotation}
      />
    </Group>
  );
};