export type CourseDeliveryMaterialFolder = {
  id: number;
  parentFolderId: number | null;
  name: string;
  sortOrder: number;
};

export type CourseDeliveryMaterialItem = {
  id: number;
  folderId: number | null;
  title: string;
  fileName: string;
  attachmentUrl: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
};

export type CourseDeliveryMaterialLibrary = {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  courseTitle: string;
  courseCode: string;
  materialsCount: number;
  folders: CourseDeliveryMaterialFolder[];
  materials: CourseDeliveryMaterialItem[];
};

export function materialFolderPath(
  folders: CourseDeliveryMaterialFolder[],
  folderId: number | null,
) {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const path: CourseDeliveryMaterialFolder[] = [];
  let current = folderId ? byId.get(folderId) : undefined;
  while (current) {
    path.unshift(current);
    current = current.parentFolderId ? byId.get(current.parentFolderId) : undefined;
  }
  return path;
}

export function childFolders(library: CourseDeliveryMaterialLibrary, folderId: number | null) {
  return library.folders
    .filter((folder) => folder.parentFolderId === folderId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export function childFiles(library: CourseDeliveryMaterialLibrary, folderId: number | null) {
  return library.materials
    .filter((item) => item.folderId === folderId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

export function currentFolderName(
  folders: CourseDeliveryMaterialFolder[],
  folderId: number | null,
) {
  if (!folderId) {
    return 'Katalog główny';
  }
  return folders.find((folder) => folder.id === folderId)?.name ?? 'Katalog główny';
}

function polishCount(value: number, one: string, few: string, many: string) {
  if (value === 1) {
    return `1 ${one}`;
  }
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${value} ${few}`;
  }
  return `${value} ${many}`;
}

export function folderContentsLabel(library: CourseDeliveryMaterialLibrary, folderId: number | null) {
  const folders = childFolders(library, folderId).length;
  const files = childFiles(library, folderId).length;
  const parts: string[] = [];
  if (folders) {
    parts.push(polishCount(folders, 'folder', 'foldery', 'folderów'));
  }
  if (files) {
    parts.push(polishCount(files, 'plik', 'pliki', 'plików'));
  }
  return parts.length ? parts.join(' · ') : 'Pusty folder';
}

export function materialFileLabel(item: CourseDeliveryMaterialItem) {
  const title = item.title || item.fileName;
  return {
    title,
    subtitle: item.fileName && item.fileName !== title ? item.fileName : undefined,
  };
}
