import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
  uploadProjectModel,
  uploadProjectPreview,
} from './api/projects'
import { FeatureTree } from './components/FeatureTree'
import { FileDropzone } from './components/FileDropzone'
import { ProjectPanel } from './components/ProjectPanel'
import { Toolbar } from './components/Toolbar'
import { Viewport3D } from './components/Viewport3D'
import type { LoadedModel, Project, TransformTool, ViewMode } from './types'
import './App.css'

function projectToModel(project: Project): LoadedModel | null {
  if (!project.model_url || !project.model_format) return null
  return {
    id: `server-${project.id}`,
    name: project.model_original_name ?? `modelo.${project.model_format}`,
    url: project.model_url,
    format: project.model_format,
    sizeBytes: project.model_size ?? 0,
    loadedAt: new Date(project.updated_at),
    fromServer: true,
  }
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [model, setModel] = useState<LoadedModel | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('shaded')
  const [transformTool, setTransformTool] = useState<TransformTool>('orbit')
  const [resetViewToken, setResetViewToken] = useState(0)
  const [showGrid, setShowGrid] = useState(true)
  const [modelColor, setModelColor] = useState('#5b8fc7')
  const [toast, setToast] = useState<string | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const previousUrl = useRef<string | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(id)
  }, [toast])

  const refreshProjects = useCallback(async () => {
    setProjectsLoading(true)
    try {
      const data = await listProjects()
      setProjects(data)
      return data
    } catch (error) {
      showToast(
        error instanceof Error
          ? `API: ${error.message}. Inicie o Laravel (php artisan serve).`
          : 'Falha ao carregar projetos',
      )
      return []
    } finally {
      setProjectsLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    void refreshProjects()
  }, [refreshProjects])

  const replaceModel = useCallback((next: LoadedModel | null) => {
    if (previousUrl.current?.startsWith('blob:')) {
      URL.revokeObjectURL(previousUrl.current)
    }
    previousUrl.current = next?.url.startsWith('blob:') ? next.url : null
    setModel(next)
  }, [])

  const handleModelLoaded = useCallback(
    (next: LoadedModel) => {
      replaceModel(next)
      showToast(`Modelo carregado: ${next.name}`)
    },
    [replaceModel, showToast],
  )

  const handleSelectProject = useCallback(
    (project: Project) => {
      setActiveProject(project)
      setModelColor(project.model_color)
      setViewMode(project.view_mode)
      setShowGrid(project.show_grid)
      replaceModel(projectToModel(project))
      showToast(`Projeto aberto: ${project.name}`)
    },
    [replaceModel, showToast],
  )

  const handleCreate = useCallback(
    async (name: string, description: string) => {
      setSaving(true)
      try {
        const project = await createProject({
          name,
          description: description || null,
          model_color: modelColor,
          view_mode: viewMode,
          show_grid: showGrid,
        })
        await refreshProjects()
        setActiveProject(project)
        replaceModel(null)
        showToast(`Projeto "${project.name}" criado`)
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Erro ao criar')
      } finally {
        setSaving(false)
      }
    },
    [modelColor, refreshProjects, replaceModel, showGrid, showToast, viewMode],
  )

  const handleRename = useCallback(
    async (name: string) => {
      if (!activeProject) return
      setSaving(true)
      try {
        const updated = await updateProject(activeProject.id, { name })
        setActiveProject(updated)
        await refreshProjects()
        showToast('Nome do projeto atualizado')
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Erro ao renomear')
      } finally {
        setSaving(false)
      }
    },
    [activeProject, refreshProjects, showToast],
  )

  const handleUpdateDescription = useCallback(
    async (description: string) => {
      if (!activeProject) return
      setSaving(true)
      try {
        const updated = await updateProject(activeProject.id, {
          description: description || null,
        })
        setActiveProject(updated)
        await refreshProjects()
        showToast('Descrição salva')
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Erro ao salvar')
      } finally {
        setSaving(false)
      }
    },
    [activeProject, refreshProjects, showToast],
  )

  const handleDelete = useCallback(async () => {
    if (!activeProject) return
    if (!window.confirm(`Excluir o projeto "${activeProject.name}"?`)) return
    setSaving(true)
    try {
      await deleteProject(activeProject.id)
      setActiveProject(null)
      replaceModel(null)
      await refreshProjects()
      showToast('Projeto excluído')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao excluir')
    } finally {
      setSaving(false)
    }
  }, [activeProject, refreshProjects, replaceModel, showToast])

  const handleSaveSettings = useCallback(async () => {
    if (!activeProject) {
      showToast('Crie ou selecione um projeto primeiro')
      return
    }
    setSaving(true)
    try {
      const updated = await updateProject(activeProject.id, {
        model_color: modelColor,
        view_mode: viewMode,
        show_grid: showGrid,
      })
      setActiveProject(updated)
      await refreshProjects()
      showToast('Configurações de vista salvas')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }, [
    activeProject,
    modelColor,
    refreshProjects,
    showGrid,
    showToast,
    viewMode,
  ])

  const handleSaveModel = useCallback(async () => {
    if (!activeProject) {
      showToast('Crie ou selecione um projeto primeiro')
      return
    }
    if (!model?.file) {
      showToast('Abra um arquivo local novo para enviar ao servidor')
      return
    }
    setSaving(true)
    try {
      const updated = await uploadProjectModel(activeProject.id, model.file)
      setActiveProject(updated)
      replaceModel(projectToModel(updated))
      await refreshProjects()
      showToast('Modelo salvo no Laravel')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro no upload')
    } finally {
      setSaving(false)
    }
  }, [activeProject, model, refreshProjects, replaceModel, showToast])

  const handleReset = useCallback(() => {
    replaceModel(null)
    showToast('Viewport limpa')
  }, [replaceModel, showToast])

  const handleCaptureImage = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas || !model) return

    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    const baseName =
      activeProject?.name?.replace(/\s+/g, '-').toLowerCase() ||
      model.name.replace(/\.[^.]+$/, '')
    link.download = `${baseName}-vista-3d.png`
    link.href = dataUrl
    link.click()

    if (activeProject) {
      try {
        const blob = await (await fetch(dataUrl)).blob()
        const updated = await uploadProjectPreview(activeProject.id, blob)
        setActiveProject(updated)
        await refreshProjects()
        showToast('PNG baixado e preview salvo no servidor')
        return
      } catch {
        // download local already done
      }
    }

    showToast('Imagem PNG gerada')
  }, [activeProject, model, refreshProjects, showToast])

  return (
    <FileDropzone onModelLoaded={handleModelLoaded} onError={showToast}>
      <div className="app-shell">
        <Toolbar
          projectName={activeProject?.name ?? null}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          transformTool={transformTool}
          onTransformToolChange={setTransformTool}
          showGrid={showGrid}
          onToggleGrid={() => setShowGrid((v) => !v)}
          modelColor={modelColor}
          onColorChange={setModelColor}
          hasModel={Boolean(model)}
          saving={saving}
          onCaptureImage={() => void handleCaptureImage()}
          onSaveProject={() => void handleSaveSettings()}
          onReset={handleReset}
          onResetView={() => {
            setResetViewToken((n) => n + 1)
            showToast('Vista e modelo restaurados')
          }}
        />

        <div className="workspace">
          <div className="side-stack">
            <ProjectPanel
              projects={projects}
              activeProject={activeProject}
              loading={projectsLoading}
              saving={saving}
              onSelect={handleSelectProject}
              onCreate={handleCreate}
              onRename={handleRename}
              onUpdateDescription={handleUpdateDescription}
              onDelete={handleDelete}
              onSaveSettings={handleSaveSettings}
              onSaveModel={handleSaveModel}
              canSaveModel={Boolean(model?.file)}
            />
            <FeatureTree model={model} project={activeProject} />
          </div>

          <main className="viewport-wrap">
            <Viewport3D
              model={model}
              viewMode={viewMode}
              modelColor={modelColor}
              showGrid={showGrid}
              transformTool={transformTool}
              canvasRef={canvasRef}
              resetViewToken={resetViewToken}
            />
            <footer className="status-bar">
              <span>
                {activeProject
                  ? `Projeto: ${activeProject.name}`
                  : 'Sem projeto selecionado'}
                {model
                  ? ` · ${model.format.toUpperCase()}`
                  : ' · aguardando arquivo'}
                {` · ferramenta: ${
                  {
                    orbit: 'câmera',
                    translate: 'mover',
                    rotate: 'girar',
                    scale: 'escala',
                  }[transformTool]
                }`}
              </span>
              <span>SolidView · React + Laravel</span>
            </footer>
          </main>
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>
    </FileDropzone>
  )
}
