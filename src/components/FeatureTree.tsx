import type { LoadedModel, Project } from '../types'
import { useFileDropzone } from './FileDropzone'

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

interface FeatureTreeProps {
  model: LoadedModel | null
  project: Project | null
}

export function FeatureTree({ model, project }: FeatureTreeProps) {
  const { openPicker } = useFileDropzone()

  return (
    <aside className="feature-tree compact">
      <div className="panel-title">Árvore de recursos</div>

      <div className="tree">
        <div className="tree-item root">
          <span className="icon cube" />
          <span>
            {project?.name ??
              (model ? model.name.replace(/\.[^.]+$/, '') : 'Peça sem título')}
          </span>
        </div>

        <div className="tree-section">Origem</div>
        <div className="tree-item indent">
          <span className="icon plane" />
          Plano Frontal
        </div>
        <div className="tree-item indent">
          <span className="icon plane" />
          Plano Superior
        </div>
        <div className="tree-item indent">
          <span className="icon plane" />
          Plano Direito
        </div>

        <div className="tree-section">Geometria importada</div>
        {model ? (
          <div className="tree-item indent active">
            <span className="icon mesh" />
            Corpo sólido ({model.format.toUpperCase()})
          </div>
        ) : (
          <div className="tree-item indent muted">Nenhum corpo carregado</div>
        )}
      </div>

      <div className="panel-block">
        <div className="panel-title">Propriedades</div>
        {model ? (
          <dl className="props">
            <div>
              <dt>Arquivo</dt>
              <dd title={model.name}>{model.name}</dd>
            </div>
            <div>
              <dt>Formato</dt>
              <dd>{model.format.toUpperCase()}</dd>
            </div>
            <div>
              <dt>Tamanho</dt>
              <dd>{formatBytes(model.sizeBytes)}</dd>
            </div>
            <div>
              <dt>Origem</dt>
              <dd>{model.fromServer ? 'Servidor Laravel' : 'Arquivo local'}</dd>
            </div>
          </dl>
        ) : (
          <p className="empty-hint">
            Importe um modelo STL/OBJ/GLTF ou uma imagem PNG/JPG e manipule no viewport.
          </p>
        )}
        <button type="button" className="btn primary full" onClick={openPicker}>
          {model ? 'Trocar arquivo' : 'Selecionar arquivo'}
        </button>
      </div>
    </aside>
  )
}
