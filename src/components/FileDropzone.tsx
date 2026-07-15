import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { LoadedModel, SupportedFormat } from '../types'

const EXTENSION_MAP: Record<string, SupportedFormat> = {
  stl: 'stl',
  obj: 'obj',
  gltf: 'gltf',
  glb: 'glb',
  png: 'png',
  jpg: 'jpg',
  jpeg: 'jpeg',
  webp: 'webp',
}

function detectFormat(fileName: string): SupportedFormat | null {
  const ext = fileName.split('.').pop()?.toLowerCase()
  if (!ext) return null
  return EXTENSION_MAP[ext] ?? null
}

interface DropContextValue {
  openPicker: () => void
}

const FileDropzoneContext = createContext<DropContextValue>({
  openPicker: () => undefined,
})

export function useFileDropzone() {
  return useContext(FileDropzoneContext)
}

interface FileDropzoneProps {
  onModelLoaded: (model: LoadedModel) => void
  onError: (message: string) => void
  children: ReactNode
}

export function FileDropzone({
  onModelLoaded,
  onError,
  children,
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)

  const loadFile = useCallback(
    (file: File) => {
      const lower = file.name.toLowerCase()
      if (lower.endsWith('.sldprt') || lower.endsWith('.sldasm')) {
        onError(
          'Arquivos nativos .sldprt/.sldasm não são lidos no navegador. No SolidWorks: Arquivo → Salvar como → STL.',
        )
        return
      }

      const format = detectFormat(file.name)
      if (!format) {
        onError(
          'Formato não suportado. Use STL, OBJ, GLTF, GLB ou imagens PNG/JPG/WebP.',
        )
        return
      }

      const url = URL.createObjectURL(file)
      onModelLoaded({
        id: crypto.randomUUID(),
        name: file.name,
        url,
        format,
        sizeBytes: file.size,
        loadedAt: new Date(),
        file,
        fromServer: false,
      })
    },
    [onModelLoaded, onError],
  )

  const openPicker = useCallback(() => {
    inputRef.current?.click()
  }, [])

  return (
    <div
      className={`drop-root ${dragging ? 'is-dragging' : ''}`}
      onDragEnter={(e) => {
        e.preventDefault()
        dragDepth.current += 1
        setDragging(true)
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        dragDepth.current -= 1
        if (dragDepth.current <= 0) {
          dragDepth.current = 0
          setDragging(false)
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) loadFile(file)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".stl,.obj,.gltf,.glb,.png,.jpg,.jpeg,.webp,image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) loadFile(file)
          e.target.value = ''
        }}
      />
      <FileDropzoneContext.Provider value={{ openPicker }}>
        {children}
      </FileDropzoneContext.Provider>
      {dragging && (
        <div className="drop-overlay">
          <div className="drop-card">
            <strong>Solte o arquivo 3D ou imagem</strong>
            <span>STL · OBJ · GLTF · GLB · PNG · JPG · WebP</span>
          </div>
        </div>
      )}
    </div>
  )
}
