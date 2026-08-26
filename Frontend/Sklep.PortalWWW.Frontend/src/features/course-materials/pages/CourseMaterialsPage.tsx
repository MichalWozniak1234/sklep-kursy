import { useEffect, useMemo, useRef, useState } from "react";
import { isAxiosError } from "axios";
import CourseAttachmentItem from "@/features/course-attachments/components/CourseAttachmentItem";
import { lecturerCourseMaterialsApi } from "@/features/course-materials/api/lecturerCourseMaterialsApi";
import { studentCourseMaterialsApi } from "@/features/course-materials/api/studentCourseMaterialsApi";
import type {
  CourseDeliveryMaterialFolder,
  CourseDeliveryMaterialItem,
  CourseDeliveryMaterialLibrary,
} from "@/features/course-materials/types";
import { buildCoursePageTagLabels } from "@/features/my-courses/utils/coursePageTags";

interface CourseMaterialsPageProps {
  courseId: number;
  deliveryId?: number;
  canManage: boolean;
  onBackToCourse: () => void;
}

type EditorState =
  | { kind: "add-file" }
  | { kind: "add-folder" }
  | { kind: "rename"; type: "folder" | "file"; id: number; name: string }
  | { kind: "move"; type: "folder" | "file"; id: number };

const ACCEPTED_FILES = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.jpeg,.png,.webp";

function folderPath(
  folders: CourseDeliveryMaterialFolder[],
  folderId: number | null,
): CourseDeliveryMaterialFolder[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const path: CourseDeliveryMaterialFolder[] = [];
  let current = folderId ? byId.get(folderId) : undefined;
  while (current) {
    path.unshift(current);
    current = current.parentFolderId ? byId.get(current.parentFolderId) : undefined;
  }
  return path;
}

function axiosMessage(error: unknown, fallback: string) {
  if (isAxiosError(error) && typeof error.response?.data?.message === "string") {
    return error.response.data.message;
  }
  return fallback;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function CourseMaterialsPage({
  courseId,
  deliveryId,
  canManage,
  onBackToCourse,
}: CourseMaterialsPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [library, setLibrary] = useState<CourseDeliveryMaterialLibrary | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [folderName, setFolderName] = useState("");
  const [fileTitle, setFileTitle] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [moveFolderId, setMoveFolderId] = useState("");

  const closeEditor = () => {
    setEditor(null);
    setFolderName("");
    setFileTitle("");
    setPendingFile(null);
    setMoveFolderId("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openEditor = (next: EditorState) => {
    setError(null);
    setMessage(null);
    setFolderName("");
    setFileTitle("");
    setPendingFile(null);
    if (next.kind !== "move") {
      setMoveFolderId("");
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setEditor(next);
  };

  const reload = async (nextFolderId: number | null = currentFolderId) => {
    if (!deliveryId) {
      return;
    }

    const resolvedDeliveryId = deliveryId;
    const data = canManage
      ? await lecturerCourseMaterialsApi.getLibrary(courseId, resolvedDeliveryId)
      : await studentCourseMaterialsApi.getLibrary(courseId, resolvedDeliveryId);
    setLibrary(data);
    if (nextFolderId && !data.folders.some((folder) => folder.id === nextFolderId)) {
      setCurrentFolderId(null);
    }
  };

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const resolvedDeliveryId = deliveryId;
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = canManage
          ? await lecturerCourseMaterialsApi.getLibrary(courseId, resolvedDeliveryId)
          : await studentCourseMaterialsApi.getLibrary(courseId, resolvedDeliveryId);
        if (!cancelled) {
          setLibrary(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setLibrary(null);
          setError(
            isAxiosError(loadError) && loadError.response?.status === 404
              ? "Nie znaleziono kursu lub nie masz do niego dostępu."
              : "Nie udało się pobrać materiałów.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [canManage, courseId, deliveryId]);

  const breadcrumbs = useMemo(
    () => (library ? folderPath(library.folders, currentFolderId) : []),
    [currentFolderId, library],
  );

  const childFolders = useMemo(
    () =>
      (library?.folders ?? [])
        .filter((folder) => folder.parentFolderId === currentFolderId)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    [currentFolderId, library],
  );

  const childFiles = useMemo(
    () =>
      (library?.materials ?? [])
        .filter((item) => item.folderId === currentFolderId)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)),
    [currentFolderId, library],
  );

  const tagLabels = useMemo(
    () => buildCoursePageTagLabels(library?.formName ?? "", library?.courseCode ?? ""),
    [library],
  );

  const moveOptions = useMemo(() => {
    if (!library || editor?.kind !== "move") {
      return [];
    }
    return library.folders.filter((folder) => {
      if (editor.type !== "folder") {
        return true;
      }
      if (folder.id === editor.id) {
        return false;
      }
      const path = folderPath(library.folders, folder.id);
      return path.every((item) => item.id !== editor.id);
    });
  }, [editor, library]);

  const handleCreateFolder = async () => {
    if (!deliveryId || !folderName.trim()) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await lecturerCourseMaterialsApi.createFolder(courseId, {
        courseDeliveryId: deliveryId,
        parentFolderId: currentFolderId,
        name: folderName.trim(),
      });
      closeEditor();
      setMessage("Folder został utworzony.");
      await reload();
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się utworzyć folderu."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFile = async () => {
    if (!deliveryId || !pendingFile) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await lecturerCourseMaterialsApi.uploadMaterial(
        courseId,
        deliveryId,
        pendingFile,
        currentFolderId,
        fileTitle.trim() || undefined,
      );
      closeEditor();
      setMessage("Plik został zapisany i jest widoczny dla studentów.");
      await reload();
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się zapisać pliku."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleRename = async () => {
    if (!editor || editor.kind !== "rename" || !editor.name.trim()) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      if (editor.type === "folder") {
        await lecturerCourseMaterialsApi.updateFolder(courseId, editor.id, {
          name: editor.name.trim(),
        });
      } else {
        await lecturerCourseMaterialsApi.updateMaterial(courseId, editor.id, {
          title: editor.name.trim(),
        });
      }
      closeEditor();
      setMessage("Nazwa została zmieniona.");
      await reload();
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się zmienić nazwy."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleMove = async () => {
    if (!editor || editor.kind !== "move") {
      return;
    }
    const nextId = moveFolderId ? Number(moveFolderId) : null;
    setIsSaving(true);
    setError(null);
    try {
      if (editor.type === "folder") {
        await lecturerCourseMaterialsApi.updateFolder(courseId, editor.id, {
          parentFolderId: nextId ?? undefined,
          moveToRoot: nextId === null,
        });
      } else {
        await lecturerCourseMaterialsApi.updateMaterial(courseId, editor.id, {
          folderId: nextId ?? undefined,
          moveToRoot: nextId === null,
        });
      }
      closeEditor();
      setMessage("Element został przeniesiony.");
      await reload();
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się przenieść elementu."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFolder = async (folder: CourseDeliveryMaterialFolder) => {
    if (!window.confirm(`Usunąć folder „${folder.name}” wraz z zawartością?`)) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await lecturerCourseMaterialsApi.deleteFolder(courseId, folder.id);
      closeEditor();
      setMessage("Folder został usunięty.");
      await reload(currentFolderId === folder.id ? folder.parentFolderId : currentFolderId);
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się usunąć folderu."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFile = async (item: CourseDeliveryMaterialItem) => {
    if (!window.confirm(`Usunąć plik „${item.title || item.fileName}”?`)) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await lecturerCourseMaterialsApi.deleteMaterial(courseId, item.id);
      closeEditor();
      setMessage("Plik został usunięty.");
      await reload();
    } catch (saveError) {
      setError(axiosMessage(saveError, "Nie udało się usunąć pliku."));
    } finally {
      setIsSaving(false);
    }
  };

  const currentFolderLabel = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : "Katalog główny";

  return (
    <div className="page-layout my-courses-page course-tasks-page student-course-tasks-page course-materials-page">
      {message ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {message}
        </div>
      ) : null}

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </button>
        </div>

        <section className="student-course-tasks-banner">
          <h1 className="student-course-tasks-banner__title">
            {library?.courseTitle ? `${library.courseTitle} - Materiały` : "Materiały"}
          </h1>
          {library?.courseCode ? (
            <span className="student-course-tasks-banner__code">{library.courseCode}</span>
          ) : null}
        </section>

        {tagLabels.length > 0 ? (
          <section className="student-course-tasks-tags">
            <div className="student-course-tasks-tags__list">
              {tagLabels.map((label) => (
                <span className="student-course-tasks-tag" key={label}>
                  {label}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        {error && !library ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie materiałów...</p>
          </div>
        ) : (
          <section className="course-materials-browser">
            <header className="course-materials-browser__bar">
              <nav aria-label="Foldery" className="course-materials-breadcrumb">
                <button onClick={() => setCurrentFolderId(null)} type="button">
                  Katalog główny
                </button>
                {breadcrumbs.map((folder) => (
                  <span key={folder.id}>
                    <span aria-hidden="true">/</span>
                    <button onClick={() => setCurrentFolderId(folder.id)} type="button">
                      {folder.name}
                    </button>
                  </span>
                ))}
              </nav>
              {canManage ? (
                <div className="course-materials-browser__actions">
                  <button
                    className="btn btn-outline"
                    disabled={isSaving}
                    onClick={() => openEditor({ kind: "add-folder" })}
                    type="button"
                  >
                    <i className="bi bi-folder-plus" aria-hidden="true" />
                    Nowy folder
                  </button>
                  <button
                    className="btn btn-primary"
                    disabled={isSaving}
                    onClick={() => openEditor({ kind: "add-file" })}
                    type="button"
                  >
                    <i className="bi bi-file-earmark-plus" aria-hidden="true" />
                    Dodaj plik
                  </button>
                </div>
              ) : null}
            </header>

            {error ? <p className="course-materials-editor__error">{error}</p> : null}

            {editor?.kind === "add-folder" ? (
              <form
                className="course-materials-editor"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleCreateFolder();
                }}
              >
                <div>
                  <h2 className="course-materials-editor__title">Nowy folder</h2>
                  <p className="course-materials-editor__hint">
                    Folder pojawi się w: {currentFolderLabel}.
                  </p>
                </div>
                <label className="course-task-editor-field">
                  <span>Nazwa folderu</span>
                  <input
                    autoFocus
                    className="course-task-field-input"
                    onChange={(event) => setFolderName(event.target.value)}
                    placeholder="np. Slajdy z wykładu"
                    value={folderName}
                  />
                </label>
                <div className="course-task-editor-actions">
                  <button className="btn btn-primary" disabled={isSaving || !folderName.trim()} type="submit">
                    Zapisz
                  </button>
                  <button className="btn btn-outline" onClick={closeEditor} type="button">
                    Anuluj
                  </button>
                </div>
              </form>
            ) : null}

            {editor?.kind === "add-file" ? (
              <form
                className="course-materials-editor"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSaveFile();
                }}
              >
                <div>
                  <h2 className="course-materials-editor__title">Dodaj plik</h2>
                  <p className="course-materials-editor__hint">
                    Wybierz plik, a następnie zapisz. Po zapisie studenci od razu go zobaczą.
                  </p>
                </div>
                <label className="course-task-editor-field">
                  <span>Tytuł (opcjonalnie)</span>
                  <input
                    className="course-task-field-input"
                    onChange={(event) => setFileTitle(event.target.value)}
                    placeholder="Jeśli puste, użyjemy nazwy pliku"
                    value={fileTitle}
                  />
                </label>
                <div className="course-task-file-picker">
                  <p className="course-task-file-picker-hint">
                    PDF, Office, ZIP, TXT albo obraz. Plik nie zostanie wgrany, dopóki nie klikniesz Zapisz.
                  </p>
                  <div className="course-task-file-picker-row">
                    <input
                      accept={ACCEPTED_FILES}
                      className="course-task-file-picker-input"
                      id="course-material-file"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        setPendingFile(file);
                        if (file && !fileTitle.trim()) {
                          setFileTitle(file.name.replace(/\.[^.]+$/, ""));
                        }
                      }}
                      ref={fileInputRef}
                      type="file"
                    />
                    <label className="course-task-file-picker-label" htmlFor="course-material-file">
                      <i className="bi bi-paperclip" aria-hidden="true" />
                      Wybierz plik
                    </label>
                    <span className="course-task-file-picker-name">
                      {pendingFile
                        ? `${pendingFile.name} (${formatFileSize(pendingFile.size)})`
                        : "Nie wybrano pliku"}
                    </span>
                  </div>
                </div>
                <div className="course-task-editor-actions">
                  <button className="btn btn-primary" disabled={isSaving || !pendingFile} type="submit">
                    Zapisz
                  </button>
                  <button className="btn btn-outline" onClick={closeEditor} type="button">
                    Anuluj
                  </button>
                </div>
              </form>
            ) : null}

            {editor?.kind === "rename" ? (
              <form
                className="course-materials-editor"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleRename();
                }}
              >
                <h2 className="course-materials-editor__title">Zmień nazwę</h2>
                <label className="course-task-editor-field">
                  <span>Nazwa</span>
                  <input
                    autoFocus
                    className="course-task-field-input"
                    onChange={(event) =>
                      setEditor((current) =>
                        current?.kind === "rename" ? { ...current, name: event.target.value } : current,
                      )
                    }
                    value={editor.name}
                  />
                </label>
                <div className="course-task-editor-actions">
                  <button className="btn btn-primary" disabled={isSaving || !editor.name.trim()} type="submit">
                    Zapisz
                  </button>
                  <button className="btn btn-outline" onClick={closeEditor} type="button">
                    Anuluj
                  </button>
                </div>
              </form>
            ) : null}

            {editor?.kind === "move" ? (
              <form
                className="course-materials-editor"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleMove();
                }}
              >
                <h2 className="course-materials-editor__title">Przenieś do folderu</h2>
                <label className="course-task-editor-field">
                  <span>Folder docelowy</span>
                  <select
                    className="course-task-field-input"
                    onChange={(event) => setMoveFolderId(event.target.value)}
                    value={moveFolderId}
                  >
                    <option value="">Katalog główny</option>
                    {moveOptions.map((folder) => (
                      <option key={folder.id} value={folder.id}>
                        {folderPath(library?.folders ?? [], folder.id)
                          .map((item) => item.name)
                          .join(" / ")}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="course-task-editor-actions">
                  <button className="btn btn-primary" disabled={isSaving} type="submit">
                    Zapisz
                  </button>
                  <button className="btn btn-outline" onClick={closeEditor} type="button">
                    Anuluj
                  </button>
                </div>
              </form>
            ) : null}

            {childFolders.length === 0 && childFiles.length === 0 && editor === null ? (
              <div className="course-materials-empty">
                <i className="bi bi-folder2-open" aria-hidden="true" />
                <p className="empty-state-title">Brak materiałów</p>
                <p className="home-section-subtitle">
                  {canManage
                    ? "Dodaj folder albo plik i zapisz, aby studenci mogli go pobrać."
                    : "Prowadzący nie dodał jeszcze plików do tej formy zajęć."}
                </p>
              </div>
            ) : (
              <div className="course-materials-list">
                {childFolders.map((folder) => (
                  <article className="course-materials-row is-folder" key={`folder-${folder.id}`}>
                    <button
                      className="course-materials-open"
                      onClick={() => setCurrentFolderId(folder.id)}
                      type="button"
                    >
                      <span className="course-materials-row__icon" aria-hidden="true">
                        <i className="bi bi-folder2" />
                      </span>
                      <span className="course-materials-row__main">
                        <strong className="course-materials-row__title">{folder.name}</strong>
                        <span className="course-materials-row__meta">Folder</span>
                      </span>
                    </button>
                    {canManage ? (
                      <div className="course-materials-row__actions">
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() =>
                            openEditor({ kind: "rename", type: "folder", id: folder.id, name: folder.name })
                          }
                          type="button"
                        >
                          Zmień nazwę
                        </button>
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() => {
                            setMoveFolderId(folder.parentFolderId ? String(folder.parentFolderId) : "");
                            setEditor({ kind: "move", type: "folder", id: folder.id });
                          }}
                          type="button"
                        >
                          Przenieś
                        </button>
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() => void handleDeleteFolder(folder)}
                          type="button"
                        >
                          Usuń
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))}
                {childFiles.map((item) => (
                  <article className="course-materials-row" key={`file-${item.id}`}>
                    <div className="course-materials-open course-materials-open--static">
                      <span className="course-materials-row__icon" aria-hidden="true">
                        <i className="bi bi-file-earmark-text" />
                      </span>
                      <span className="course-materials-row__main">
                        <strong className="course-materials-row__title">{item.title || item.fileName}</strong>
                        <span className="course-materials-row__meta">{item.fileName}</span>
                        {item.attachmentUrl ? (
                          <CourseAttachmentItem
                            attachmentFileName={item.fileName || item.title}
                            attachmentPath={item.attachmentUrl}
                            className="course-materials-download"
                          />
                        ) : (
                          <span className="course-materials-row__meta">Brak pliku</span>
                        )}
                      </span>
                    </div>
                    {canManage ? (
                      <div className="course-materials-row__actions">
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() =>
                            openEditor({
                              kind: "rename",
                              type: "file",
                              id: item.id,
                              name: item.title || item.fileName,
                            })
                          }
                          type="button"
                        >
                          Zmień nazwę
                        </button>
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() => {
                            setMoveFolderId(item.folderId ? String(item.folderId) : "");
                            setEditor({ kind: "move", type: "file", id: item.id });
                          }}
                          type="button"
                        >
                          Przenieś
                        </button>
                        <button
                          className="course-materials-icon-btn"
                          disabled={isSaving}
                          onClick={() => void handleDeleteFile(item)}
                          type="button"
                        >
                          Usuń
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
