import React, { useState, useRef } from 'react';
import { Group, Line } from 'react-konva';

interface FreestyleDrawingProps {
  isActive: boolean;
  onComplete: (points: number[][]) => void;
  onCancel: () => void;
  onPointsChange?: (hasPoints: boolean, points?: number[][]) => void;
}

export const FreestyleDrawing: React.FC<FreestyleDrawingProps> = ({
  isActive,
  onComplete,
  onCancel,
  onPointsChange,
}) => {
  const [points, setPoints] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const stageRef = useRef<any>(null);

  if (!isActive) return null;

  const handleMouseDown = (e: any) => {
    setIsDrawing(true);
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (pointer) {
      const newPoints = [pointer.x, pointer.y];
      setPoints(newPoints);
      // Convert to coordinate pairs format for callback
      const coordPairs = [[pointer.x, pointer.y]];
      onPointsChange?.(true, coordPairs);
    }
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing) return;
    
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (pointer) {
      setPoints(prev => {
        const newPoints = [...prev, pointer.x, pointer.y];
        // Convert to coordinate pairs for callback
        const coordPairs: number[][] = [];
        for (let i = 0; i < newPoints.length; i += 2) {
          if (i + 1 < newPoints.length) {
            coordPairs.push([newPoints[i], newPoints[i + 1]]);
          }
        }
        onPointsChange?.(coordPairs.length >= 3, coordPairs);
        return newPoints;
      });
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleComplete = () => {
    if (points.length >= 6) { // At least 3 points (6 coordinates)
      // Convert flat array to coordinate pairs
      const coordinates: number[][] = [];
      for (let i = 0; i < points.length; i += 2) {
        if (i + 1 < points.length) {
          coordinates.push([points[i], points[i + 1]]);
        }
      }
      onComplete(coordinates);
    }
    setPoints([]);
  };

  const handleCancel = () => {
    setPoints([]);
    onCancel();
  };

  return (
    <Group
      onMouseDown={handleMouseDown}
      onMousemove={handleMouseMove}
      onMouseup={handleMouseUp}
    >
      {points.length > 0 && (
        <Line
          points={points}
          stroke="#007bff"
          strokeWidth={3}
          lineCap="round"
          lineJoin="round"
          opacity={0.8}
        />
      )}
    </Group>
  );
};