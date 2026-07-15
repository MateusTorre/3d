import { useEffect, useState } from 'react'
import type { Project } from '../types'

interface ProjectPanelProps {
  projects: Project[]
  activeProject: Project | null
  loading: boolean
  saving: boolean
  onSelect: (project: Project) => void
  onCreate: (name: string, description: string) => Promise<void>
  onRename: (name: string) => Promise<void>
  onUpdateDescription: (description: string) => Promise<void>
  onDelete: () => Promise<void>
  onSaveSettings: () => Promise<void>
  onSaveModel: () => Promise<void>
  canSaveModel: boolean
}

export function ProjectPanel({
  projects,
  activeProject,
  loading,
  saving,
  onSelect,
  onCreate,
  onRename,
  onUpdateDescription,
  onDelete,
  onSaveSettings,
  onSaveModel,
  canSaveModel,
}: ProjectPanelProps) {
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    setEditName(activeProject?.name ?? '')
    setEditDescription(activeProject?.description ?? '')
  }, [activeProject])

  return (
    <aside className="project-panel">
      <div className="panel-title">Projetos</div>

      <div className="project-actions">
        <button
          type="button"
          className="btn primary full"
          onClick={() => setShowCreate((v) => !v)}
        >
          {showCreate ? 'Cancelar' : 'Novo projeto'}
        </button>
      </div>

      {showCreate && (
        <form
          className="project-form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!newName.trim()) return
            await onCreate(newName.trim(), newDescription.trim())
            setNewName('')
            setNewDescription('')
            setShowCreate(false)
          }}
        >
          <label>
            Nome do projeto
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex.: Suporte motor"
              maxLength={120}
              required
              autoFocus
            />
          </label>
          <label>
            Descrição
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Opcional"
              rows={2}
            />
          </label>
          <button type="submit" className="btn primary full" disabled={saving}>
            Criar projeto
          </button>
        </form>
      )}

      <div className="project-list">
        {loading && <p className="empty-hint">Carregando projetos…</p>}
        {!loading && projects.length === 0 && (
          <p className="empty-hint">Nenhum projeto ainda. Crie o primeiro.</p>
        )}
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            className={`project-item ${activeProject?.id === project.id ? 'active' : ''}`}
            onClick={() => onSelect(project)}
          >
            <strong>{project.name}</strong>
            <span>
              {project.has_model
                ? project.model_format?.toUpperCase()
                : 'Sem modelo'}
            </span>
          </button>
        ))}
      </div>

      {activeProject && (
        <div className="panel-block">
          <div className="panel-title">Projeto ativo</div>
          <form
            className="project-form"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!editName.trim()) return
              await onRename(editName.trim())
            }}
          >
            <label>
              Nome
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={120}
                required
              />
            </label>
            <label>
              Descrição
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
              />
            </label>
            <div className="btn-row">
              <button
                type="submit"
                className="btn primary"
                disabled={saving || editName.trim() === activeProject.name}
              >
                Renomear
              </button>
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => onUpdateDescription(editDescription)}
              >
                Salvar desc.
              </button>
            </div>
          </form>

          <div className="btn-row stacked">
            <button
              type="button"
              className="btn primary full"
              disabled={saving}
              onClick={onSaveSettings}
            >
              Salvar vista (cor/grade)
            </button>
            <button
              type="button"
              className="btn full"
              disabled={saving || !canSaveModel}
              onClick={onSaveModel}
              title="Envia o arquivo 3D atual para o Laravel"
            >
              Salvar modelo no servidor
            </button>
            <button
              type="button"
              className="btn ghost danger full"
              disabled={saving}
              onClick={onDelete}
            >
              Excluir projeto
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
