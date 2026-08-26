import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { openCourseAttachment } from '@/attachments/api';
import { useAuth } from '@/auth/AuthProvider';
import {
  createLecturerMaterialFolder,
  deleteLecturerMaterial,
  deleteLecturerMaterialFolder,
  getLecturerMaterials,
  updateLecturerMaterial,
  updateLecturerMaterialFolder,
  uploadLecturerMaterial,
} from '@/course-materials/api';
import { MaterialsLocationHeader } from '@/course-materials/components/MaterialsLocationHeader';
import {
  childFiles,
  childFolders,
  currentFolderName,
  folderContentsLabel,
  materialFileLabel,
  type CourseDeliveryMaterialLibrary,
} from '@/course-materials/types';
import { AppText } from '@/design/components/AppText';
import { AppTextInput } from '@/design/components/AppTextInput';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { SelectField } from '@/design/components/SelectField';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getLecturerCourseDetail } from '@/lecturer/api';

type Composer = 'folder' | 'file' | 'rename' | null;

export default function LecturerCourseMaterialsScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string; deliveryId?: string }>();
  const courseId = Number(params.courseId);
  const initialDeliveryId = Number(params.deliveryId);
  const [deliveries, setDeliveries] = useState<{ id: number; formName: string }[]>([]);
  const [deliveryId, setDeliveryId] = useState<number | null>(
    Number.isInteger(initialDeliveryId) && initialDeliveryId > 0 ? initialDeliveryId : null,
  );
  const [library, setLibrary] = useState<CourseDeliveryMaterialLibrary | null>(null);
  const [folderId, setFolderId] = useState<number | null>(null);
  const [composer, setComposer] = useState<Composer>(null);
  const [folderName, setFolderName] = useState('');
  const [pendingFile, setPendingFile] = useState<{
    uri: string;
    name: string;
    mimeType?: string | null;
  } | null>(null);
  const [fileTitle, setFileTitle] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const [renameTarget, setRenameTarget] = useState<{ type: 'folder' | 'file'; id: number; name: string } | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial', nextDeliveryId?: number | null) => {
      if (!session || !Number.isInteger(courseId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const detail = await getLecturerCourseDetail(session.token, courseId);
        setDeliveries(detail.deliveries);
        const resolvedId =
          nextDeliveryId ??
          deliveryId ??
          detail.deliveries.find((item) => item.isAssignedToCurrentLecturer)?.id ??
          detail.deliveries[0]?.id ??
          null;
        setDeliveryId(resolvedId);
        if (!resolvedId) {
          setLibrary(null);
          return;
        }
        const data = await getLecturerMaterials(session.token, courseId, resolvedId);
        setLibrary(data);
        setFolderId((current) =>
          current && data.folders.some((folder) => folder.id === current) ? current : null,
        );
      } catch (err) {
        setLibrary(null);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać materiałów.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, deliveryId, session],
  );

  useEffect(() => {
    void load();
  }, [courseId, session]);

  const folders = useMemo(() => (library ? childFolders(library, folderId) : []), [folderId, library]);
  const files = useMemo(() => (library ? childFiles(library, folderId) : []), [folderId, library]);
  const contentsLabel = useMemo(
    () => (library ? folderContentsLabel(library, folderId) : ''),
    [folderId, library],
  );
  const locationName = useMemo(
    () => (library ? currentFolderName(library.folders, folderId) : 'Katalog główny'),
    [folderId, library],
  );

  const closeComposer = () => {
    setComposer(null);
    setFolderName('');
    setPendingFile(null);
    setFileTitle('');
    setRenameTarget(null);
    setRenameValue('');
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    if (!session || !deliveryId) {
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await action();
      closeComposer();
      await load('refresh', deliveryId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : fallback);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateFolder = () =>
    run(async () => {
      if (!session || !deliveryId || !folderName.trim()) {
        return;
      }
      await createLecturerMaterialFolder(session.token, courseId, {
        courseDeliveryId: deliveryId,
        parentFolderId: folderId,
        name: folderName.trim(),
      });
    }, 'Nie udało się utworzyć folderu.');

  const handlePickFile = async () => {
    const picked = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (picked.canceled || !picked.assets[0]) {
      setComposer(null);
      return;
    }
    const file = picked.assets[0];
    setPendingFile({ uri: file.uri, name: file.name, mimeType: file.mimeType });
    setFileTitle(file.name.replace(/\.[^.]+$/, ''));
    setComposer('file');
  };

  const handleSaveFile = () =>
    run(async () => {
      if (!session || !deliveryId || !pendingFile) {
        return;
      }
      await uploadLecturerMaterial(
        session.token,
        courseId,
        deliveryId,
        pendingFile,
        folderId,
        fileTitle.trim() || undefined,
      );
    }, 'Nie udało się zapisać pliku.');

  const confirmDeleteFolder = (id: number, name: string) => {
    Alert.alert('Usunąć folder?', `Folder „${name}” i jego zawartość zostaną usunięte.`, [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () =>
          void run(
            () => deleteLecturerMaterialFolder(session!.token, courseId, id).then(() => undefined),
            'Nie udało się usunąć folderu.',
          ),
      },
    ]);
  };

  const confirmDeleteFile = (id: number, name: string) => {
    Alert.alert('Usunąć plik?', `Plik „${name}” zostanie usunięty.`, [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () =>
          void run(
            () => deleteLecturerMaterial(session!.token, courseId, id).then(() => undefined),
            'Nie udało się usunąć pliku.',
          ),
      },
    ]);
  };

  const openRename = (type: 'folder' | 'file', id: number, name: string) => {
    setComposer('rename');
    setRenameTarget({ type, id, name });
    setRenameValue(name);
  };

  const handleRename = () =>
    run(async () => {
      if (!session || !renameTarget || !renameValue.trim()) {
        return;
      }
      if (renameTarget.type === 'folder') {
        await updateLecturerMaterialFolder(session.token, courseId, renameTarget.id, {
          name: renameValue.trim(),
        });
      } else {
        await updateLecturerMaterial(session.token, courseId, renameTarget.id, {
          title: renameValue.trim(),
        });
      }
    }, 'Nie udało się zmienić nazwy.');

  const openFile = async (url: string, fileName: string) => {
    if (!session) {
      return;
    }
    try {
      await openCourseAttachment(session.token, url, fileName);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się otworzyć pliku.');
    }
  };

  const openFolderActions = (id: number, name: string) => {
    Alert.alert(name, 'Co chcesz zrobić z tym folderem?', [
      { text: 'Zmień nazwę', onPress: () => openRename('folder', id, name) },
      { text: 'Usuń', style: 'destructive', onPress: () => confirmDeleteFolder(id, name) },
      { text: 'Anuluj', style: 'cancel' },
    ]);
  };

  const openFileActions = (id: number, name: string) => {
    Alert.alert(name, 'Co chcesz zrobić z tym plikiem?', [
      { text: 'Zmień nazwę', onPress: () => openRename('file', id, name) },
      { text: 'Usuń', style: 'destructive', onPress: () => confirmDeleteFile(id, name) },
      { text: 'Anuluj', style: 'cancel' },
    ]);
  };

  return (
    <Screen
      title="Materiały"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh', deliveryId)}
        />
      }
    >
      {isLoading ? (
        <LoadingState rows={4} />
      ) : (
        <>
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}
          <SelectField
            label="Forma zajęć"
            options={deliveries.map((item) => ({ id: item.id, label: item.formName }))}
            placeholder="Wybierz formę"
            selectedId={deliveryId}
            onSelect={(id) => {
              setFolderId(null);
              closeComposer();
              void load('initial', id);
            }}
          />
          {!library ? (
            <EmptyState
              icon="cloud-download-outline"
              title="Brak formy zajęć"
              description="Ten kurs nie ma jeszcze form, do których można dodać materiały."
            />
          ) : (
            <>
              <MaterialsLocationHeader
                library={library}
                folderId={folderId}
                contentsLabel={contentsLabel}
                onOpenFolder={(nextId) => {
                  setFolderId(nextId);
                  closeComposer();
                }}
              />
              {composer === 'folder' ? (
                <View style={styles.formCard}>
                  <AppText size="title" weight="bold">
                    Nowy folder
                  </AppText>
                  <AppText size="small" tone="muted">
                    Zostanie utworzony w: {locationName}
                  </AppText>
                  <AppTextInput
                    onChangeText={setFolderName}
                    placeholder="Nazwa folderu"
                    value={folderName}
                  />
                  <PrimaryButton disabled={isSaving || !folderName.trim()} onPress={() => void handleCreateFolder()}>
                    Zapisz
                  </PrimaryButton>
                  <SecondaryButton onPress={closeComposer}>Anuluj</SecondaryButton>
                </View>
              ) : composer === 'file' && pendingFile ? (
                <View style={styles.formCard}>
                  <AppText size="title" weight="bold">
                    Dodaj plik
                  </AppText>
                  <AppText size="small" tone="muted">
                    {pendingFile.name}
                  </AppText>
                  <AppTextInput
                    onChangeText={setFileTitle}
                    placeholder="Tytuł pliku"
                    value={fileTitle}
                  />
                  <AppText size="small" tone="muted">
                    Po zapisie plik będzie od razu widoczny dla studentów.
                  </AppText>
                  <PrimaryButton disabled={isSaving} onPress={() => void handleSaveFile()}>
                    Zapisz
                  </PrimaryButton>
                  <SecondaryButton onPress={closeComposer}>Anuluj</SecondaryButton>
                </View>
              ) : composer === 'rename' && renameTarget ? (
                <View style={styles.formCard}>
                  <AppText size="title" weight="bold">
                    Zmień nazwę
                  </AppText>
                  <AppText size="small" tone="muted">
                    {renameTarget.name}
                  </AppText>
                  <AppTextInput onChangeText={setRenameValue} placeholder="Nowa nazwa" value={renameValue} />
                  <PrimaryButton disabled={isSaving || !renameValue.trim()} onPress={() => void handleRename()}>
                    Zapisz
                  </PrimaryButton>
                  <SecondaryButton onPress={closeComposer}>Anuluj</SecondaryButton>
                </View>
              ) : (
                <View style={styles.toolbar}>
                  <SecondaryButton onPress={() => setComposer('folder')}>Nowy folder</SecondaryButton>
                  <PrimaryButton disabled={isSaving} onPress={() => void handlePickFile()}>
                    Dodaj plik
                  </PrimaryButton>
                </View>
              )}
              {folders.length === 0 && files.length === 0 ? (
                <EmptyState
                  icon="folder-open-outline"
                  title="Ten folder jest pusty"
                  description="Dodaj folder albo plik i zapisz, aby studenci mogli go pobrać."
                />
              ) : (
                <View style={styles.list}>
                  <AppText size="caption" tone="muted">
                    Przytrzymaj folder lub plik, aby zmienić nazwę albo usunąć.
                  </AppText>
                  {folders.map((folder) => (
                    <ListRow
                      key={`folder-${folder.id}`}
                      icon="folder-outline"
                      title={folder.name}
                      subtitle={folderContentsLabel(library, folder.id)}
                      onPress={() => setFolderId(folder.id)}
                      onLongPress={() => openFolderActions(folder.id, folder.name)}
                    />
                  ))}
                  {files.map((item) => {
                    const label = materialFileLabel(item);
                    return (
                      <ListRow
                        key={`file-${item.id}`}
                        icon="document-text-outline"
                        title={label.title}
                        subtitle={label.subtitle}
                        meta="Pobierz"
                        onPress={() => void openFile(item.attachmentUrl, item.fileName || item.title)}
                        onLongPress={() => openFileActions(item.id, item.title || item.fileName)}
                      />
                    );
                  })}
                </View>
              )}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: { gap: spacing.sm },
  list: { gap: spacing.md },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    ...shadows.soft,
  },
});
