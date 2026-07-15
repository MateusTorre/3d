import { useFileDropzone } from './FileDropzone'
import type { TransformTool, ViewMode } from '../types'

interface ToolbarProps {
  projectName: string | null
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  transformTool: TransformTool
  onTransformToolChange: (tool: TransformTool) => void
  showGrid: boolean
  onToggleGrid: () => void
  modelColor: string
  onColorChange: (color: string) => void
  hasModel: boolean
  saving: boolean
  onCaptureImage: () => void
  onSaveProject: () => void
  onReset: () => void
  onResetView: () => void
}

export function Toolbar({
  projectName,
  viewMode,
  onViewModeChange,
  transformTool,
  onTransformToolChange,
  showGrid,
  onToggleGrid,
  modelColor,
  onColorChange,
  hasModel,
  saving,
  onCaptureImage,
  onSaveProject,
  onReset,
  onResetView,
}: ToolbarProps) {
  const { openPicker } = useFileDropzone()

  return (
    <header className="toolbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden />
        <div>
          <strong>SolidView</strong>
          <small>{projectName ?? 'Nenhum projeto aberto'}</small>
        </div>
      </div>

      <div className="toolbar-group">
        <button type="button" className="btn primary" onClick={openPicker}>
          Abrir arquivo
        </button>
        <button
          type="button"
          className="btn"
          disabled={!projectName || saving}
          onClick={onSaveProject}
          title="Salva cor, grade e modo de exibição no Laravel"
        >
          Salvar projeto
        </button>
        <button
          type="button"
          className="btn"
          disabled={!hasModel}
          onClick={onCaptureImage}
          title="Exportar captura PNG da vista 3D"
        >
          Gerar imagem
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={!hasModel}
          onClick={onReset}
        >
          Limpar
        </button>
      </div>

      <div className="toolbar-group modes">
        <span className="label">Manipular</span>
        {(
          [
            ['orbit', 'Câmera'],
            ['translate', 'Mover'],
            ['rotate', 'Girar'],
            ['scale', 'Escala'],
          ] as const
        ).map(([tool, label]) => (
          <button
            key={tool}
            type="button"
            className={`btn chip ${transformTool === tool ? 'active' : ''}`}
            onClick={() => onTransformToolChange(tool)}
            title={label}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="btn chip"
          onClick={onResetView}
          title="Restaura câmera e posição do modelo"
        >
          Reset vista
        </button>
      </div>

      <div className="toolbar-group modes">
        <span className="label">Exibição</span>
        {(
          [
            ['shaded', 'Sombreado'],
            ['wireframe', 'Arame'],
            ['shaded-edges', 'Arestas'],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            className={`btn chip ${viewMode === mode ? 'active' : ''}`}
            onClick={() => onViewModeChange(mode)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="toolbar-group">
        <label className="color-field">
          <span className="label">Cor</span>
          <input
            type="color"
            value={modelColor}
            onChange={(e) => onColorChange(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={`btn chip ${showGrid ? 'active' : ''}`}
          onClick={onToggleGrid}
        >
          Grade
        </button>
      </div>
    </header>
  )
}
