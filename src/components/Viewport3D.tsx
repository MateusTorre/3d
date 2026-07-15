import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Grid,
  OrbitControls,
  PerspectiveCamera,
  TransformControls,
} from '@react-three/drei'
import type { Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { ModelViewer } from './ModelViewer'
import type { LoadedModel, TransformTool, ViewMode } from '../types'

interface Viewport3DProps {
  model: LoadedModel | null
  viewMode: ViewMode
  modelColor: string
  showGrid: boolean
  transformTool: TransformTool
  canvasRef: RefObject<HTMLCanvasElement | null>
  resetViewToken?: number
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.6, 0.6, 0.6]} />
      <meshStandardMaterial color="#2b6cb0" wireframe />
    </mesh>
  )
}

function SceneContent({
  model,
  viewMode,
  modelColor,
  showGrid,
  transformTool,
  resetViewToken = 0,
}: {
  model: LoadedModel | null
  viewMode: ViewMode
  modelColor: string
  showGrid: boolean
  transformTool: TransformTool
  resetViewToken?: number
}) {
  const modelGroupRef = useRef<Group>(null)
  const [target, setTarget] = useState<Group | null>(null)
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const [draggingGizmo, setDraggingGizmo] = useState(false)
  const { camera } = useThree()

  const isOrbit = transformTool === 'orbit'
  const gizmoMode =
    transformTool === 'orbit'
      ? null
      : (transformTool as 'translate' | 'rotate' | 'scale')

  useLayoutEffect(() => {
    setTarget(modelGroupRef.current)
  }, [model?.id])

  useEffect(() => {
    if (!target) return
    target.position.set(0, 0, 0)
    target.rotation.set(0, 0, 0)
    target.scale.set(1, 1, 1)
  }, [model?.id, target])

  useEffect(() => {
    if (!resetViewToken) return
    camera.position.set(2.8, 2.2, 3.4)
    controlsRef.current?.target.set(0, 0.3, 0)
    controlsRef.current?.update()
    if (target) {
      target.position.set(0, 0, 0)
      target.rotation.set(0, 0, 0)
      target.scale.set(1, 1, 1)
    }
  }, [resetViewToken, camera, target])

  return (
    <>
      <color attach="background" args={['#c8d0d8']} />
      <PerspectiveCamera makeDefault position={[2.8, 2.2, 3.4]} fov={42} />
      <ambientLight intensity={0.45} />
      <directionalLight
        castShadow
        position={[6, 10, 4]}
        intensity={1.25}
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-4, 3, -2]} intensity={0.35} />
      <Environment preset="warehouse" />

      {showGrid && (
        <Grid
          infiniteGrid
          fadeDistance={28}
          fadeStrength={3}
          sectionSize={1}
          sectionThickness={1.1}
          sectionColor="#6d7d8f"
          cellSize={0.2}
          cellThickness={0.6}
          cellColor="#9aa8b6"
          position={[0, -0.01, 0]}
        />
      )}

      <Suspense fallback={<LoadingFallback />}>
        <group ref={modelGroupRef}>
          {model ? (
            <ModelViewer model={model} viewMode={viewMode} color={modelColor} />
          ) : (
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.9, 0.7, 0.55]} />
              <meshStandardMaterial
                color="#7a8a9c"
                metalness={0.25}
                roughness={0.5}
              />
            </mesh>
          )}
        </group>
      </Suspense>

      {gizmoMode && target && (
        <TransformControls
          object={target}
          mode={gizmoMode}
          size={0.9}
          space="world"
          onMouseDown={() => setDraggingGizmo(true)}
          onMouseUp={() => setDraggingGizmo(false)}
        />
      )}

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.4}
        scale={12}
        blur={2.2}
        far={4}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={(isOrbit || !gizmoMode) && !draggingGizmo}
        enableDamping
        dampingFactor={0.08}
        enablePan
        enableRotate
        enableZoom
        panSpeed={0.9}
        rotateSpeed={0.85}
        zoomSpeed={1.1}
        minDistance={0.35}
        maxDistance={60}
        target={[0, 0.3, 0]}
      />
    </>
  )
}

const TOOL_HINTS: Record<TransformTool, string> = {
  orbit:
    'Câmera: esquerdo gira · direito desloca · scroll aproxima',
  translate: 'Mover modelo: arraste os eixos coloridos do gizmo',
  rotate: 'Girar modelo: arraste os anéis do gizmo',
  scale: 'Escalar modelo: arraste os eixos do gizmo',
}

export function Viewport3D({
  model,
  viewMode,
  modelColor,
  showGrid,
  transformTool,
  canvasRef,
  resetViewToken = 0,
}: Viewport3DProps) {
  return (
    <div className="viewport">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        style={{ touchAction: 'none' }}
        onCreated={({ gl }) => {
          canvasRef.current = gl.domElement
          gl.domElement.addEventListener('contextmenu', (e) =>
            e.preventDefault(),
          )
        }}
      >
        <SceneContent
          model={model}
          viewMode={viewMode}
          modelColor={modelColor}
          showGrid={showGrid}
          transformTool={transformTool}
          resetViewToken={resetViewToken}
        />
      </Canvas>

      <div className="viewport-controls-hint">{TOOL_HINTS[transformTool]}</div>

      {!model && (
        <div className="viewport-hint">
          <p>Arraste um arquivo CAD ou use Abrir arquivo</p>
          <span>Formatos: STL · OBJ · GLTF · GLB · PNG · JPG</span>
        </div>
      )}
    </div>
  )
}
