
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Maximize2, Layers, Settings, RotateCw, Camera, RefreshCcw, Activity, Dna } from 'lucide-react';
import { ProteinStructure } from '../types';

interface ThreeDVisualizerProps {
  smiles?: string;
  protein?: ProteinStructure | null;
  mode?: 'molecule' | 'protein';
}

export const ThreeDVisualizer: React.FC<ThreeDVisualizerProps> = ({ smiles, protein, mode = 'molecule' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'ball-stick' | 'space-fill' | 'wireframe' | 'ribbon'>('ball-stick');
  const [rotationSpeed, setRotationSpeed] = useState(0.002);

  // Scene refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const mainGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Setup Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate 900
    scene.fog = new THREE.Fog(0x0f172a, 10, 80);
    sceneRef.current = scene;

    // 2. Setup Camera
    const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    camera.position.z = mode === 'protein' ? 30 : 15;
    cameraRef.current = camera;

    // 3. Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x22d3ee, 1, 50); // Cyan glow
    pointLight.position.set(-5, -5, 5);
    scene.add(pointLight);

    // 5. Generate Content
    if (mode === 'protein' && protein) {
        generateProteinVisuals();
        setViewMode('ribbon');
    } else {
        generateMoleculeVisuals();
    }

    setLoading(false);

    // 6. Animation Loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      if (mainGroupRef.current) {
        mainGroupRef.current.rotation.y += rotationSpeed;
        if (mode === 'molecule') {
             mainGroupRef.current.rotation.x += rotationSpeed * 0.5;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [mode, protein]);

  // Update molecule when mode changes
  useEffect(() => {
      if (mode === 'protein') {
          generateProteinVisuals();
      } else {
          generateMoleculeVisuals();
      }
  }, [viewMode]);

  const generateMoleculeVisuals = () => {
    if (!sceneRef.current) return;
    if (mainGroupRef.current) sceneRef.current.remove(mainGroupRef.current);

    const group = new THREE.Group();
    mainGroupRef.current = group;

    // Procedural Small Molecule
    const atomCount = 20;
    const bondDist = 1.5;
    const atoms: any[] = [];
    atoms.push({ x: 0, y: 0, z: 0, element: 'C' });

    for(let i=1; i<atomCount; i++) {
        const parent = atoms[Math.floor(Math.random() * atoms.length)];
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        
        atoms.push({
            x: parent.x + bondDist * Math.sin(phi) * Math.cos(theta),
            y: parent.y + bondDist * Math.sin(phi) * Math.sin(theta),
            z: parent.z + bondDist * Math.cos(phi),
            element: Math.random() > 0.7 ? (Math.random() > 0.5 ? 'O' : 'N') : 'C'
        });
    }

    const sphereGeo = new THREE.SphereGeometry(viewMode === 'space-fill' ? 1.0 : 0.4, 32, 32);
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: 0x333333, roughness: 0.2, metalness: 0.1 });
    const oxygenMat = new THREE.MeshPhysicalMaterial({ color: 0xff4444, roughness: 0.2, metalness: 0.1 });
    const nitrogenMat = new THREE.MeshPhysicalMaterial({ color: 0x4444ff, roughness: 0.2, metalness: 0.1 });
    const bondMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });

    atoms.forEach((atom, idx) => {
        if (viewMode !== 'wireframe') {
            const mat = atom.element === 'O' ? oxygenMat : (atom.element === 'N' ? nitrogenMat : carbonMat);
            const mesh = new THREE.Mesh(sphereGeo, mat);
            mesh.position.set(atom.x, atom.y, atom.z);
            group.add(mesh);
        }
        // Bonds logic (simplified)
        if (idx > 0) {
             // Connect to nearest previously created atom
             let closest = atoms[0];
             let minDist = 999;
             for(let j=0; j<idx; j++) {
                 const d = Math.sqrt(Math.pow(atom.x - atoms[j].x, 2) + Math.pow(atom.y - atoms[j].y, 2) + Math.pow(atom.z - atoms[j].z, 2));
                 if(d < minDist) { minDist = d; closest = atoms[j]; }
             }
             if (minDist < 2.5) {
                 const start = new THREE.Vector3(atom.x, atom.y, atom.z);
                 const end = new THREE.Vector3(closest.x, closest.y, closest.z);
                 const direction = new THREE.Vector3().subVectors(end, start);
                 const length = direction.length();
                 if (viewMode === 'ball-stick' || viewMode === 'wireframe') {
                    const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, length, 8), bondMat);
                    bond.position.copy(start).add(direction.multiplyScalar(0.5));
                    bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
                    group.add(bond);
                 }
             }
        }
    });
    sceneRef.current.add(group);
  };

  const generateProteinVisuals = () => {
      if (!sceneRef.current) return;
      if (mainGroupRef.current) sceneRef.current.remove(mainGroupRef.current);
      
      const group = new THREE.Group();
      mainGroupRef.current = group;

      // Procedural Protein Backbone (Random Walk with smoothing)
      const residues = protein ? protein.sequence.length : 100;
      const points: THREE.Vector3[] = [];
      let currentPos = new THREE.Vector3(0, -10, 0);
      
      // Generate backbone path
      for (let i = 0; i < Math.min(residues, 300); i++) {
          points.push(currentPos.clone());
          // Random walk but biasing towards a globular shape
          const step = new THREE.Vector3(
              (Math.random() - 0.5) * 2,
              (Math.random() - 0.2) * 2, // Upward bias
              (Math.random() - 0.5) * 2
          ).normalize().multiplyScalar(1.2);
          
          currentPos.add(step);
          
          // Spiral simulation for alpha helices
          if (i % 20 < 10) {
              currentPos.add(new THREE.Vector3(Math.cos(i)*0.5, 0, Math.sin(i)*0.5));
          }
      }

      // Create Curve
      const curve = new THREE.CatmullRomCurve3(points);
      
      // Ribbon Geometry
      if (viewMode === 'ribbon' || viewMode === 'ball-stick') {
          const tubeGeo = new THREE.TubeGeometry(curve, points.length * 4, 0.4, 8, false);
          const tubeMat = new THREE.MeshPhongMaterial({ 
              color: 0x6366f1, // Indigo
              shininess: 30,
              flatShading: false
          });
          const mesh = new THREE.Mesh(tubeGeo, tubeMat);
          group.add(mesh);
      }
      
      // Highlight "Active Sites" (Simulated points along the curve)
      if (protein && protein.activeSites) {
          const activeIndices = [10, 25, 40, points.length - 10]; // Mock indices
          const siteGeo = new THREE.SphereGeometry(0.8, 16, 16);
          const siteMat = new THREE.MeshBasicMaterial({ color: 0xef4444 }); // Red
          
          activeIndices.forEach(idx => {
              if (idx < points.length) {
                  const pt = points[idx];
                  const mesh = new THREE.Mesh(siteGeo, siteMat);
                  mesh.position.copy(pt);
                  group.add(mesh);
              }
          });
      }

      // Space Fill Cloud
      if (viewMode === 'space-fill') {
           const cloudGeo = new THREE.SphereGeometry(0.8, 8, 8);
           const cloudMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.6 });
           points.forEach(pt => {
               const mesh = new THREE.Mesh(cloudGeo, cloudMat);
               mesh.position.copy(pt);
               group.add(mesh);
           });
      }

      sceneRef.current.add(group);
  };

  const takeScreenshot = () => {
     if(rendererRef.current && mountRef.current) {
         const link = document.createElement('a');
         link.download = mode === 'protein' ? 'protein-structure.png' : 'molecule-render.png';
         link.href = rendererRef.current.domElement.toDataURL('image/png');
         link.click();
     }
  };

  return (
    <div className="h-[600px] w-full rounded-xl overflow-hidden relative bg-black border border-slate-800 shadow-2xl group">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
         <div className="bg-slate-900/90 backdrop-blur p-2 rounded-lg border border-slate-700">
             <p className="text-[10px] uppercase text-slate-500 font-bold mb-2 px-1">Style</p>
             <div className="flex flex-col gap-2">
                <button 
                  onClick={() => setViewMode(mode === 'protein' ? 'ribbon' : 'ball-stick')}
                  className={`p-2 rounded hover:bg-slate-700 ${viewMode === 'ball-stick' || viewMode === 'ribbon' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400'}`}
                  title={mode === 'protein' ? "Ribbon" : "Ball & Stick"}
                >
                  {mode === 'protein' ? <Dna size={18} /> : <Layers size={18} />}
                </button>
                <button 
                  onClick={() => setViewMode('space-fill')}
                  className={`p-2 rounded hover:bg-slate-700 ${viewMode === 'space-fill' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400'}`}
                  title="Space Filling"
                >
                  <div className="w-4 h-4 rounded-full border-2 border-current"></div>
                </button>
             </div>
         </div>
      </div>
      
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button onClick={takeScreenshot} className="p-2 bg-slate-900/80 backdrop-blur rounded-lg text-slate-300 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500 transition-all">
          <Camera size={18} />
        </button>
        <button onClick={() => setRotationSpeed(s => s === 0 ? 0.005 : 0)} className="p-2 bg-slate-900/80 backdrop-blur rounded-lg text-slate-300 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500 transition-all">
          <RefreshCcw size={18} className={rotationSpeed > 0 ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="absolute bottom-6 right-6 bg-slate-900/80 backdrop-blur p-4 rounded-xl border border-slate-700 text-xs space-y-2 select-none">
            <h4 className="font-bold text-slate-300 mb-2">{mode === 'protein' ? 'Structure Legend' : 'Atom Legend'}</h4>
            {mode === 'protein' ? (
                <>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-indigo-500"></div> <span>Backbone</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div> <span>Active Site</span>
                    </div>
                </>
            ) : (
                <>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div> <span>Oxygen</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div> <span>Nitrogen</span>
                    </div>
                </>
            )}
      </div>

      {/* Main Viewport */}
      <div ref={mountRef} className="w-full h-full cursor-move" />
      
      {loading && (
           <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-20">
               <RotateCw className="animate-spin text-cyan-500" size={32} />
           </div>
      )}
    </div>
  );
};
