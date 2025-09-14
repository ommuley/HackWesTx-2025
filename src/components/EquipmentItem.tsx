import React from 'react';
import { Group, Rect, Text, Circle, Line } from 'react-konva';
import { PlacedEquipment } from '../utils/collisionDetection';
import { formatEquipmentLabel } from '../utils/equipmentLoader';
import { ResizeHandles } from './ResizeHandles';
import { SafetyZoneResizeHandles } from './SafetyZoneResizeHandles';

interface EquipmentItemProps {
  equipment: PlacedEquipment;
  isColliding: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
  onResize?: (id: string, newWidthPx: number, newHeightPx: number) => void;
  onResizeEnd?: (id: string) => void;
  onSafetyZoneResize?: (id: string, front: number, rear: number, left: number, right: number) => void;
}

export const EquipmentItem: React.FC<EquipmentItemProps> = ({
  equipment,
  isColliding,
  isSelected,
  onSelect,
  onDragEnd,
  onResize,
  onResizeEnd,
  onSafetyZoneResize,
}) => {
  const { x, y, spec } = equipment;

  // Equipment rectangle (green)
  const equipmentColor = isColliding ? '#ff6b6b' : '#51cf66';
  const equipmentStroke = isSelected ? '#339af0' : '#2f9e44';

  // Exclusion zone rectangle (red dashed outline)
  const exclusionWidth = spec.widthPx + spec.exclusionPx.left + spec.exclusionPx.right;
  const exclusionHeight = spec.heightPx + spec.exclusionPx.front + spec.exclusionPx.rear;
  const exclusionX = x - exclusionWidth / 2;
  const exclusionY = y - exclusionHeight / 2;

  const label = formatEquipmentLabel(equipment.type);

  const handleResize = (newWidth: number, newHeight: number) => {
    if (onResize) {
      onResize(equipment.id, newWidth, newHeight);
    }
  };

  const handleResizeEnd = () => {
    if (onResizeEnd) {
      onResizeEnd(equipment.id);
    }
  };

  const handleSafetyZoneResize = (front: number, rear: number, left: number, right: number) => {
    if (onSafetyZoneResize) {
      onSafetyZoneResize(equipment.id, front, rear, left, right);
    }
  };

  const renderEquipmentShape = () => {
    const equipmentColor = isColliding ? '#ff6b6b' : '#51cf66';
    const equipmentStroke = isSelected ? '#339af0' : '#2f9e44';
    const strokeWidth = isSelected ? 3 : 2;
    const rotation = spec.orientation || 0;

    switch (spec.shape) {
      case 'circle':
        const radius = Math.min(spec.widthPx, spec.heightPx) / 2;
        return (
          <Circle
            x={x}
            y={y}
            radius={radius}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            rotation={rotation}
          />
        );

      case 'ellipse':
        return (
          <Circle
            x={x}
            y={y}
            radiusX={spec.widthPx / 2}
            radiusY={spec.heightPx / 2}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            rotation={rotation}
          />
        );

      case 'triangle':
        const trianglePoints = [
          0, -spec.heightPx / 2,  // Top point (relative to center)
          -spec.widthPx / 2, spec.heightPx / 2,  // Bottom left
          spec.widthPx / 2, spec.heightPx / 2,  // Bottom right
        ];
        return (
          <Line
            x={x}
            y={y}
            points={trianglePoints}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            closed={true}
            rotation={rotation}
          />
        );

      case 'diamond':
        const diamondPoints = [
          0, -spec.heightPx / 2,  // Top (relative to center)
          spec.widthPx / 2, 0,   // Right
          0, spec.heightPx / 2,  // Bottom
          -spec.widthPx / 2, 0,   // Left
        ];
        return (
          <Line
            x={x}
            y={y}
            points={diamondPoints}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            closed={true}
            rotation={rotation}
          />
        );

      case 'hexagon':
        const hexSize = Math.min(spec.widthPx, spec.heightPx) / 2;
        const hexPoints = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          hexPoints.push(
            hexSize * Math.cos(angle),
            hexSize * Math.sin(angle)
          );
        }
        return (
          <Line
            x={x}
            y={y}
            points={hexPoints}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            closed={true}
            rotation={rotation}
          />
        );

      case 'polygon':
        if (spec.customPoints && spec.customPoints.length >= 3) {
          const points = spec.customPoints.flat();
          return (
            <Line
              x={x}
              y={y}
              points={points}
              fill={equipmentColor}
              stroke={equipmentStroke}
              strokeWidth={strokeWidth}
              opacity={0.8}
              closed={true}
              rotation={rotation}
            />
          );
        }
        // Fall back to rectangle if no custom points
        break;

      case 'freestyle':
        if (spec.customPoints && spec.customPoints.length >= 3) {
          const points = spec.customPoints.flat();
          return (
            <Line
              x={x}
              y={y}
              points={points}
              fill={equipmentColor}
              stroke={equipmentStroke}
              strokeWidth={strokeWidth}
              opacity={0.8}
              closed={true}
              lineCap="round"
              lineJoin="round"
              rotation={rotation}
            />
          );
        }
        // Fall back to rectangle if no custom points
        break;

      case 'rectangle':
      default:
        return (
          <Rect
            x={x - spec.widthPx / 2}
            y={y - spec.heightPx / 2}
            width={spec.widthPx}
            height={spec.heightPx}
            fill={equipmentColor}
            stroke={equipmentStroke}
            strokeWidth={strokeWidth}
            opacity={0.8}
            offsetX={spec.widthPx / 2}
            offsetY={spec.heightPx / 2}
            rotation={rotation}
          />
        );
    }
  };

  return (
    <Group
      x={0}
      y={0}
      draggable={true} // Always allow dragging
      onDragEnd={(e) => {
        const node = e.target;
        onDragEnd(node.x() + x, node.y() + y);
        node.position({ x: 0, y: 0 });
      }}
      onClick={onSelect}
      onTap={onSelect}
    >
      {/* Exclusion zone (red dashed outline) */}
      <Rect
        x={x - exclusionWidth / 2}
        y={y - exclusionHeight / 2}
        width={exclusionWidth}
        height={exclusionHeight}
        fill="transparent"
        stroke="#ff6b6b"
        strokeWidth={2}
        dash={[5, 5]}
        opacity={isSelected ? 0.8 : 0.4}
        offsetX={exclusionWidth / 2}
        offsetY={exclusionHeight / 2}
        rotation={spec.orientation || 0}
      />

      {/* Equipment shape */}
      {renderEquipmentShape()}

      {/* Equipment label */}
      <Text
        x={x - spec.widthPx / 2}
        y={y - 8}
        width={spec.widthPx}
        text={label}
        fontSize={12}
        fontFamily="Arial"
        fill="#000"
        align="center"
        wrap="none"
        ellipsis={true}
      />

      {/* Equipment dimensions text */}
      <Text
        x={x - spec.widthPx / 2}
        y={y + 8}
        width={spec.widthPx}
        text={`${spec.widthFt}' × ${spec.heightFt}'`}
        fontSize={10}
        fontFamily="Arial"
        fill="#666"
        align="center"
      />

      {/* Resize handles when selected */}
      {isSelected && onResize && (
        <ResizeHandles
          x={x}
          y={y}
          width={spec.widthPx}
          height={spec.heightPx}
          onResize={handleResize}
          onResizeEnd={handleResizeEnd}
        />
      )}

      {/* Safety zone resize handles when selected */}
      {isSelected && onSafetyZoneResize && (
        <SafetyZoneResizeHandles
          x={x}
          y={y}
          equipmentWidth={spec.widthPx}
          equipmentHeight={spec.heightPx}
          safetyZone={{
            front: spec.exclusionPx.front,
            rear: spec.exclusionPx.rear,
            left: spec.exclusionPx.left,
            right: spec.exclusionPx.right,
          }}
          rotation={spec.orientation || 0}
          onSafetyZoneResize={handleSafetyZoneResize}
        />
      )}
    </Group>
  );
};