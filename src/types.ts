export type SupportedFormat =
  | 'stl'
  | 'obj'
  | 'gltf'
  | 'glb'
  | 'png'
  | 'jpg'
  | 'jpeg'
  | 'webp'

export const IMAGE_FORMATS: SupportedFormat[] = ['png', 'jpg', 'jpeg', 'webp']

export function isImageFormat(format: SupportedFormat): boolean {
  return IMAGE_FORMATS.includes(format)
}

export interface LoadedModel {
  id: string
  name: string
  url: string
  format: SupportedFormat
  sizeBytes: number
  loadedAt: Date
  /** Arquivo local ainda não enviado ao servidor */
  file?: File
  fromServer?: boolean
}

export type ViewMode = 'shaded' | 'wireframe' | 'shaded-edges'

/** Ferramenta de manipulação no viewport */
export type TransformTool = 'orbit' | 'translate' | 'rotate' | 'scale'

export interface Project {
  id: number
  name: string
  description: string | null
  model_color: string
  view_mode: ViewMode
  show_grid: boolean
  model_original_name: string | null
  model_format: SupportedFormat | null
  model_size: number | null
  model_url: string | null
  preview_url: string | null
  has_model: boolean
  created_at: string
  updated_at: string
}

export interface ProjectPayload {
  name: string
  description?: string | null
  model_color?: string
  view_mode?: ViewMode
  show_grid?: boolean
}
