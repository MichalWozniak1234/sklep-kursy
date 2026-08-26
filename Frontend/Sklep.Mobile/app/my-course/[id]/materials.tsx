import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { openCourseAttachment } from '@/attachments/api';
import { useAuth } from '@/auth/AuthProvider';
import { getStudentMaterials } from '@/course-materials/api';
import { MaterialsLocationHeader } from '@/course-materials/components/MaterialsLocationHeader';
import {
  childFiles,
  childFolders,
  folderContentsLabel,
  materialFileLabel,
  type CourseDeliveryMaterialLibrary,
} from '@/course-materials/types';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { parseRouteInt } from '@/my-courses/filters';

export default function MyCourseMaterialsScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId?: string }>();
  const courseId = parseRouteInt(params.id);
  const deliveryId = parseRouteInt(params.deliveryId);
  const [library, setLibrary] = useState<CourseDeliveryMaterialLibrary | null>(null);
  const [folderId, setFolderId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !courseId || !deliveryId) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const data = await getStudentMaterials(session.token, courseId, deliveryId);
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
  }, [load]);

  const folders = useMemo(() => (library ? childFolders(library, folderId) : []), [folderId, library]);
  const files = useMemo(() => (library ? childFiles(library, folderId) : []), [folderId, library]);
  const contentsLabel = useMemo(
    () => (library ? folderContentsLabel(library, folderId) : ''),
    [folderId, library],
  );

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

  return (
    <Screen
      title="Materiały"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {isLoading ? (
        <LoadingState rows={4} />
      ) : error ? (
        <InlineNotice tone="danger" title="Materiały niedostępne" description={error} />
      ) : !library || !deliveryId ? (
        <EmptyState
          icon="cloud-download-outline"
          title="Brak formy zajęć"
          description="Wróć do kursu i wybierz formę, aby zobaczyć materiały."
        />
      ) : (
        <>
          <MaterialsLocationHeader
            library={library}
            folderId={folderId}
            contentsLabel={contentsLabel}
            onOpenFolder={setFolderId}
          />
          {folders.length === 0 && files.length === 0 ? (
            <EmptyState
              icon="folder-open-outline"
              title="Ten folder jest pusty"
              description="Prowadzący nie dodał jeszcze plików do tego miejsca."
            />
          ) : (
            <View style={styles.list}>
              {folders.map((folder) => (
                <ListRow
                  key={`folder-${folder.id}`}
                  icon="folder-outline"
                  title={folder.name}
                  subtitle={folderContentsLabel(library, folder.id)}
                  onPress={() => setFolderId(folder.id)}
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
                  />
                );
              })}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
