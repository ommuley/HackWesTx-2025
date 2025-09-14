import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage } from 'react-konva';
import { PlacedEquipment, checkCollisions, getAllCollisions } from '../utils/collisionDetection';
import { EquipmentSpec } from '../utils/equipmentLoader';
import { TFW, pixelToCoord } from '../utils/tfwParser';
import { EquipmentItem } from './EquipmentItem';
import { FreestyleDrawing } from './FreestyleDrawing';

interface FracPadCanvasProps {
  droneImage: HTMLImageElement | null;
  tfw: TFW | null;
  equipmentSpecs: EquipmentSpec[];
  placedEquipment: PlacedEquipment[];
  onEquipmentMove: (id: string, x: number, y: number) => void;
  onEquipmentSelect: (equipment: PlacedEquipment | null) => void;
  onEquipmentResize?: (id: string, newWidthPx: number, newHeightPx: number) => void;
  onEquipmentResizeEnd?: (id: string) => void;
  onSafetyZoneResize?: (id: string, front: number, rear: number, left: number, right: number) => void;
  selectedEquipment: PlacedEquipment | null;
  isFreestyleDrawing?: boolean;
  onFreestyleComplete?: (points: number[][]) => void;
  onFreestyleCancel?: () => void;
  onDrawingPointsChange?: (hasPoints: boolean, points?: number[][]) => void;
  canvasWidth?: number;
  canvasHeight?: number;
}

export const FracPadCanvas: React.FC<FracPadCanvasProps> = ({
  droneImage,
  tfw,
  equipmentSpecs,
  placedEquipment,
  onEquipmentMove,
  onEquipmentSelect,
  onEquipmentResize,
  onEquipmentResizeEnd,
  onSafetyZoneResize,
  selectedEquipment,
  isFreestyleDrawing = false,
  onFreestyleComplete,
  onFreestyleCancel,
  onDrawingPointsChange,
  canvasWidth = 1200,
  canvasHeight = 800,
}) => {
  const stageRef = useRef<any>(null);
  const [collisions, setCollisions] = useState<Array<[string, string]>>([]);

  // Update collisions whenever equipment moves
  useEffect(() => {
    if (placedEquipment.length > 1) {
      const newCollisions = getAllCollisions(placedEquipment, true);
      setCollisions(newCollisions);
    } else {
      setCollisions([]);
    }
  }, [placedEquipment]);

  const handleEquipmentDragEnd = (id: string, newX: number, newY: number) => {
    onEquipmentMove(id, newX, newY);
  };

  const handleStageClick = (e: any) => {
    // Deselect equipment when clicking on empty canvas
    if (e.target === e.target.getStage()) {
      onEquipmentSelect(null);
    }
  };

  const isEquipmentColliding = (equipmentId: string): boolean => {
    return collisions.some(([id1, id2]) => id1 === equipmentId || id2 === equipmentId);
  };

  return (
    <div className="canvas-container">
      <Stage
        width={canvasWidth}
        height={canvasHeight}
        ref={stageRef}
        onClick={handleStageClick}
        onTap={handleStageClick}
        style={{ border: '1px solid #ccc', cursor: 'crosshair' }}
      >
        <Layer>
          {/* Drone image background */}
          {droneImage && (
            <KonvaImage
              image={droneImage}
              width={canvasWidth}
              height={canvasHeight}
              opacity={0.7}
            />
          )}

          {/* Placed equipment */}
          {placedEquipment.map((equipment) => (
            <EquipmentItem
              key={equipment.id}
              equipment={equipment}
              isColliding={isEquipmentColliding(equipment.id)}
              isSelected={selectedEquipment?.id === equipment.id}
              onSelect={() => onEquipmentSelect(equipment)}
              onDragEnd={(x, y) => handleEquipmentDragEnd(equipment.id, x, y)}
              onResize={onEquipmentResize}
              onResizeEnd={onEquipmentResizeEnd}
              onSafetyZoneResize={onSafetyZoneResize}
            />
          ))}

          {/* Freestyle drawing overlay */}
          <FreestyleDrawing
            isActive={isFreestyleDrawing}
            onComplete={onFreestyleComplete || (() => {})}
            onCancel={onFreestyleCancel || (() => {})}
            onPointsChange={onDrawingPointsChange}
          />
        </Layer>
      </Stage>
      
      {/* Canvas info */}
      <div className="canvas-info" style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        <div>Canvas: {canvasWidth} × {canvasHeight} pixels</div>
        {tfw && (
          <div>
            Scale: {Math.abs(tfw.A).toFixed(6)} units/pixel
          </div>
        )}
        {collisions.length > 0 && (
          <div style={{ color: '#ff6b6b', fontWeight: 'bold' }}>
            ⚠️ {collisions.length} collision(s) detected
          </div>
        )}
      </div>
    </div>
  );
};