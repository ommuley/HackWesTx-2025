import React, { useState, useEffect, useCallback } from 'react';
import { FracPadCanvas } from './components/FracPadCanvas';
import { EquipmentPalette } from './components/EquipmentPalette';
import { EquipmentInfoPanel } from './components/EquipmentInfoPanel';
import { FreestyleDrawingModal } from './components/FreestyleDrawingModal';
import { PlacedEquipment } from './utils/collisionDetection';
import { EquipmentSpec, EquipmentShape, loadEquipmentSpecs } from './utils/equipmentLoader';
import { EquipmentOrientation } from './components/OrientationSelector';
import { ZoneType, CustomZoneConfig } from './utils/zoneTypes';
import { TFW, parseTFWFile, pixelsToFeet, feetToPixels } from './utils/tfwParser';
import { exportEquipmentLayout } from './utils/csvExport';
import { saveCustomShape } from './utils/customShapeManager';
import equipmentSpecsData from '../Public/equipment_specifications.json';

function App() {
  const [droneImage, setDroneImage] = useState<HTMLImageElement | null>(null);
  const [tfw, setTfw] = useState<TFW | null>(null);
  const [equipmentSpecs, setEquipmentSpecs] = useState<EquipmentSpec[]>([]);
  const [placedEquipment, setPlacedEquipment] = useState<PlacedEquipment[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<PlacedEquipment | null>(null);
  const [nextId, setNextId] = useState(1);
  const [isFreestyleDrawing, setIsFreestyleDrawing] = useState(false);
  const [drawingEquipmentType, setDrawingEquipmentType] = useState<string | null>(null);
  const [hasDrawingPoints, setHasDrawingPoints] = useState(false);

  // Load drone image on component mount
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setDroneImage(img);
    };
    img.onerror = (error) => {
      console.error('Failed to load drone image:', error);
    };
    img.src = '/Public/example-1-planning.jpg';
  }, []);

  // Load TFW file on component mount
  useEffect(() => {
    fetch('/Public/example-1-planning.tfw')
      .then(response => response.blob())
      .then(blob => {
        const file = new File([blob], 'example-1-planning.tfw', { type: 'text/plain' });
        return parseTFWFile(file);
      })
      .then(tfwData => {
        setTfw(tfwData);
      })
      .catch(error => {
        console.error('Failed to load TFW file:', error);
      });
  }, []);

  // Load equipment specifications when TFW is available
  useEffect(() => {
    if (tfw) {
      const specs = loadEquipmentSpecs(equipmentSpecsData as any, tfw);
      setEquipmentSpecs(specs);
    }
  }, [tfw]);

  const handleAddEquipment = useCallback((
    type: string, 
    shape: EquipmentShape = 'rectangle',
    orientation: EquipmentOrientation = 0,
    zoneConfig?: CustomZoneConfig,
    activeZones?: Set<ZoneType>
  ) => {
    const baseSpec = equipmentSpecs.find(s => s.type === type);
    if (!baseSpec) return;

    // Create spec with the selected shape and orientation
    const spec: EquipmentSpec = {
      ...baseSpec,
      shape,
      orientation,
    };

    const newEquipment: PlacedEquipment = {
      id: `equipment-${nextId}`,
      type,
      x: 300 + Math.random() * 100, // Random position near center
      y: 200 + Math.random() * 100,
      spec,
    };

    setPlacedEquipment(prev => [...prev, newEquipment]);
    setNextId(prev => prev + 1);
    setSelectedEquipment(newEquipment);
  }, [equipmentSpecs, nextId]);

  const handleStartFreestyleDrawing = useCallback((equipmentType: string) => {
    setDrawingEquipmentType(equipmentType);
    setIsFreestyleDrawing(true);
    setHasDrawingPoints(false);
  }, []);

  const [currentDrawingPoints, setCurrentDrawingPoints] = useState<number[][]>([]);

  const handleFreestyleComplete = useCallback((points: number[][] = currentDrawingPoints) => {
    if (!drawingEquipmentType) return;

    const baseSpec = equipmentSpecs.find(s => s.type === drawingEquipmentType);
    if (!baseSpec) return;

    // Calculate bounding box for the custom shape
    const xs = points.map(p => p[0]);
    const ys = points.map(p => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    
    const widthPx = maxX - minX;
    const heightPx = maxY - minY;

    // Create spec with custom shape
    const spec: EquipmentSpec = {
      ...baseSpec,
      shape: 'freestyle',
      orientation: 0, // Default orientation for freestyle shapes
      widthPx,
      heightPx,
      customPoints: points,
    };

    const newEquipment: PlacedEquipment = {
      id: `equipment-${nextId}`,
      type: drawingEquipmentType,
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      spec,
    };

    setPlacedEquipment(prev => [...prev, newEquipment]);
    setNextId(prev => prev + 1);
    setSelectedEquipment(newEquipment);
    
    // Reset drawing state
    setIsFreestyleDrawing(false);
    setDrawingEquipmentType(null);
  }, [drawingEquipmentType, equipmentSpecs, nextId]);

  const handleFreestyleCancel = useCallback(() => {
    setIsFreestyleDrawing(false);
    setDrawingEquipmentType(null);
    setHasDrawingPoints(false);
  }, []);

  const handleDrawingPointsChange = useCallback((hasPoints: boolean, points?: number[][]) => {
    setHasDrawingPoints(hasPoints);
    if (points) {
      setCurrentDrawingPoints(points);
    }
  }, []);

  const handleEquipmentMove = useCallback((id: string, x: number, y: number) => {
    setPlacedEquipment(prev =>
      prev.map(equipment =>
        equipment.id === id ? { ...equipment, x, y } : equipment
      )
    );

    // Update selected equipment if it's the one being moved
    setSelectedEquipment(prev =>
      prev?.id === id ? { ...prev, x, y } : prev
    );
  }, []);

  const handleRemoveEquipment = useCallback((id: string) => {
    setPlacedEquipment(prev => prev.filter(equipment => equipment.id !== id));
    setSelectedEquipment(prev => prev?.id === id ? null : prev);
  }, []);

  const handleExportCSV = useCallback(() => {
    if (!tfw) {
      alert('TFW data not loaded. Cannot export.');
      return;
    }

    if (placedEquipment.length === 0) {
      alert('No equipment placed. Nothing to export.');
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `frac_pad_layout_${timestamp}.csv`;
    exportEquipmentLayout(placedEquipment, tfw, filename);
  }, [placedEquipment, tfw]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'tfw') => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (type === 'image') {
      const img = new Image();
      img.onload = () => setDroneImage(img);
      img.src = URL.createObjectURL(file);
    } else if (type === 'tfw') {
      try {
        const tfwData = await parseTFWFile(file);
        setTfw(tfwData);
      } catch (error) {
        console.error('Error parsing TFW file:', error);
        alert(`Error parsing TFW file: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };


  const handleEquipmentResize = useCallback((id: string, newWidthPx: number, newHeightPx: number) => {
    if (!tfw) return;

    // Convert pixels back to feet for the updated spec
    const newWidthFt = pixelsToFeet(newWidthPx, tfw);
    const newHeightFt = pixelsToFeet(newHeightPx, tfw);

    // Update the placed equipment with new dimensions (keep position unchanged)
    setPlacedEquipment(prev =>
      prev.map(equipment => {
        if (equipment.id === id) {
          const updatedSpec = {
            ...equipment.spec,
            widthPx: newWidthPx,
            heightPx: newHeightPx,
            widthFt: newWidthFt,
            heightFt: newHeightFt,
          };
          // Keep the same x, y position
          return { ...equipment, spec: updatedSpec };
        }
        return equipment;
      })
    );

    // Update selected equipment if it's the one being resized
    setSelectedEquipment(prev => {
      if (prev?.id === id) {
        const updatedSpec = {
          ...prev.spec,
          widthPx: newWidthPx,
          heightPx: newHeightPx,
          widthFt: newWidthFt,
          heightFt: newHeightFt,
        };
        // Keep the same x, y position
        return { ...prev, spec: updatedSpec };
      }
      return prev;
    });
  }, [tfw]);

  const handleEquipmentResizeEnd = useCallback((id: string) => {
    // Find the resized equipment and save its new dimensions as a custom shape
    const resizedEquipment = placedEquipment.find(eq => eq.id === id);
    if (resizedEquipment && tfw) {
      saveCustomShape(resizedEquipment.type, resizedEquipment.spec);
      
      // Update equipment specs for this type
      setEquipmentSpecs(prev =>
        prev.map(spec =>
          spec.type === resizedEquipment.type ? resizedEquipment.spec : spec
        )
      );
    }
  }, [placedEquipment, tfw]);

  const handleSafetyZoneResize = useCallback((id: string, front: number, rear: number, left: number, right: number) => {
    if (!tfw) return;

    // Convert pixels to feet for the updated exclusion zones
    const frontFt = pixelsToFeet(front, tfw);
    const rearFt = pixelsToFeet(rear, tfw);
    const leftFt = pixelsToFeet(left, tfw);
    const rightFt = pixelsToFeet(right, tfw);

    // Update the placed equipment with new safety zone dimensions
    setPlacedEquipment(prev =>
      prev.map(equipment => {
        if (equipment.id === id) {
          const updatedSpec = {
            ...equipment.spec,
            exclusionPx: {
              front,
              rear,
              left,
              right,
            },
            exclusionFt: {
              front: frontFt,
              rear: rearFt,
              left: leftFt,
              right: rightFt,
            },
          };
          return { ...equipment, spec: updatedSpec };
        }
        return equipment;
      })
    );

    // Update selected equipment if it's the one being resized
    setSelectedEquipment(prev => {
      if (prev?.id === id) {
        const updatedSpec = {
          ...prev.spec,
          exclusionPx: {
            front,
            rear,
            left,
            right,
          },
          exclusionFt: {
            front: frontFt,
            rear: rearFt,
            left: leftFt,
            right: rightFt,
          },
        };
        return { ...prev, spec: updatedSpec };
      }
      return prev;
    });
  }, [tfw]);

  return (
    <div className="app" style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1>Frac Pad Layout Planner</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
          <label>
            Upload Drone Image:
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'image')}
              style={{ marginLeft: '5px' }}
            />
          </label>
          <label>
            Upload TFW File:
            <input
              type="file"
              accept=".tfw,.jgw,.pgw,.gfw"
              onChange={(e) => handleFileUpload(e, 'tfw')}
              style={{ marginLeft: '5px' }}
            />
          </label>
          <button
            onClick={handleExportCSV}
            disabled={placedEquipment.length === 0}
            style={{
              background: placedEquipment.length > 0 ? '#51cf66' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '8px 16px',
              cursor: placedEquipment.length > 0 ? 'pointer' : 'not-allowed',
            }}
          >
            Export CSV ({placedEquipment.length} items)
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr 300px', gap: '20px' }}>
        {/* Left panel - Equipment Palette */}
        <div>
          <EquipmentPalette
            equipmentSpecs={equipmentSpecs}
            onAddEquipment={handleAddEquipment}
            onStartFreestyleDrawing={handleStartFreestyleDrawing}
          />
        </div>

        {/* Center panel - Canvas */}
        <div>
          <FracPadCanvas
            droneImage={droneImage}
            tfw={tfw}
            equipmentSpecs={equipmentSpecs}
            placedEquipment={placedEquipment}
            onEquipmentMove={handleEquipmentMove}
            onEquipmentSelect={setSelectedEquipment}
            onEquipmentResize={handleEquipmentResize}
            onEquipmentResizeEnd={handleEquipmentResizeEnd}
            onSafetyZoneResize={handleSafetyZoneResize}
            selectedEquipment={selectedEquipment}
            isFreestyleDrawing={isFreestyleDrawing}
            onFreestyleComplete={handleFreestyleComplete}
            onFreestyleCancel={handleFreestyleCancel}
            onDrawingPointsChange={handleDrawingPointsChange}
          />
          
          {/* Status info */}
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
            Status: {!droneImage && 'No image loaded'} {!tfw && 'No TFW loaded'} 
            {droneImage && tfw && `Ready (${equipmentSpecs.length} equipment types available)`}
          </div>
        </div>

        {/* Right panel - Equipment Info */}
        <div>
          <EquipmentInfoPanel
            selectedEquipment={selectedEquipment}
            tfw={tfw}
            onRemoveEquipment={handleRemoveEquipment}
            placedEquipment={placedEquipment}
          />
        </div>
      </div>

      {/* Freestyle Drawing Modal */}
      <FreestyleDrawingModal
        isVisible={isFreestyleDrawing}
        hasPoints={hasDrawingPoints}
        onComplete={() => handleFreestyleComplete(currentDrawingPoints)}
        onCancel={handleFreestyleCancel}
      />

    </div>
  );
}

export default App;