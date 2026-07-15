import { useEffect, useMemo, useState } from 'react'
import { useLoader } from '@react-three/fiber'
import { Center } from '@react-three/drei'
import * as THREE from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { LoadedModel, ViewMode } from '../types'
import { isImageFormat } from '../types'

interface ModelViewerProps {
  model: LoadedModel
  viewMode: ViewMode
  color: string
}

function applyMaterials(
  object: THREE.Object3D,
  viewMode: ViewMode,
  color: string,
) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return

    const material = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.35,
      roughness: 0.45,
      flatShading: false,
      wireframe: viewMode === 'wireframe',
      side: THREE.DoubleSide,
    })

    child.material = material
    child.castShadow = true
    child.receiveShadow = true

    if (viewMode === 'shaded-edges') {
      const edges = new THREE.EdgesGeometry(child.geometry, 20)
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: '#1a2332', linewidth: 1 }),
      )
      line.name = '__edges'
      child.add(line)
    }
  })
}

function StlModel({
  url,
  viewMode,
  color,
}: {
  url: string
  viewMode: ViewMode
  color: string
}) {
  const geometry = useLoader(STLLoader, url)

  useEffect(() => {
    geometry.computeVertexNormals()
    geometry.center()
  }, [geometry])

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        metalness={0.35}
        roughness={0.45}
        wireframe={viewMode === 'wireframe'}
        side={THREE.DoubleSide}
      />
      {viewMode === 'shaded-edges' && (
        <lineSegments>
          <edgesGeometry args={[geometry, 20]} />
          <lineBasicMaterial color="#1a2332" />
        </lineSegments>
      )}
    </mesh>
  )
}

function ObjModel({
  url,
  viewMode,
  color,
}: {
  url: string
  viewMode: ViewMode
  color: string
}) {
  const object = useLoader(OBJLoader, url)

  const cloned = useMemo(() => {
    const copy = object.clone(true)
    applyMaterials(copy, viewMode, color)
    return copy
  }, [object, viewMode, color])

  return <primitive object={cloned} />
}

function GltfModel({
  url,
  viewMode,
  color,
}: {
  url: string
  viewMode: ViewMode
  color: string
}) {
  const gltf = useLoader(GLTFLoader, url)

  const cloned = useMemo(() => {
    const copy = gltf.scene.clone(true)
    applyMaterials(copy, viewMode, color)
    return copy
  }, [gltf, viewMode, color])

  return <primitive object={cloned} />
}

/** Plano 3D com a imagem — pode ser movido, girado e escalado pelo gizmo */
function ImagePlane({
  url,
  viewMode,
}: {
  url: string
  viewMode: ViewMode
}) {
  const texture = useLoader(THREE.TextureLoader, url)
  const [aspect, setAspect] = useState(1)

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    texture.needsUpdate = true

    const image = texture.image as HTMLImageElement | ImageBitmap | undefined
    if (image && 'width' in image && image.width && image.height) {
      setAspect(image.width / image.height)
    }
  }, [texture])

  const width = aspect >= 1 ? 2.4 : 2.4 * aspect
  const height = aspect >= 1 ? 2.4 / aspect : 2.4

  const planeGeo = useMemo(
    () => new THREE.PlaneGeometry(width, height),
    [width, height],
  )

  return (
    <mesh
      geometry={planeGeo}
      castShadow
      receiveShadow
      position={[0, height / 2, 0]}
    >
      <meshStandardMaterial
        map={viewMode === 'wireframe' ? null : texture}
        color={viewMode === 'wireframe' ? '#5b8fc7' : '#ffffff'}
        wireframe={viewMode === 'wireframe'}
        transparent
        side={THREE.DoubleSide}
        metalness={0.05}
        roughness={0.85}
      />
      {viewMode === 'shaded-edges' && (
        <lineSegments>
          <edgesGeometry args={[planeGeo]} />
          <lineBasicMaterial color="#1a2332" />
        </lineSegments>
      )}
    </mesh>
  )
}

export function ModelViewer({ model, viewMode, color }: ModelViewerProps) {
  return (
    <Center>
      {model.format === 'stl' && (
        <StlModel url={model.url} viewMode={viewMode} color={color} />
      )}
      {model.format === 'obj' && (
        <ObjModel url={model.url} viewMode={viewMode} color={color} />
      )}
      {(model.format === 'gltf' || model.format === 'glb') && (
        <GltfModel url={model.url} viewMode={viewMode} color={color} />
      )}
      {isImageFormat(model.format) && (
        <ImagePlane url={model.url} viewMode={viewMode} />
      )}
    </Center>
  )
}
