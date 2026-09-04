import { useCallback, useEffect, useState } from "react";
import {
  ANNOUNCEMENT_PAGE_SIZE,
  portalContentApi,
} from "@/features/portal-content/api/portalContentApi";
import type {
  CreatePortalAnnouncementRequest,
  PortalAnnouncement,
  UpdatePortalAnnouncementRequest,
} from "@/features/portal-content/types/portalContent";

const emptyForm: CreatePortalAnnouncementRequest = {
  title: "",
  body: "",
  imageUrl: "",
  isPublished: false,
  targetAudience: 0,
};

export function useMarketingAnnouncementsPage() {
  const [items, setItems] = useState<PortalAnnouncement[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CreatePortalAnnouncementRequest>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await portalContentApi.getAnnouncements({
          page,
          pageSize: ANNOUNCEMENT_PAGE_SIZE,
        });
        if (cancelled) {
          return;
        }

        setItems(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      } catch (error) {
        if (!cancelled) {
          console.error("Error while loading announcements:", error);
          setErrorMessage("Nie udalo sie pobrac komunikatow.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [page, reloadToken]);

  const selectItem = useCallback(async (item: PortalAnnouncement) => {
    setSelectedId(item.id);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const detail = await portalContentApi.getAnnouncement(item.id);
      setFormState({
        title: detail.title,
        body: detail.body,
        imageUrl: detail.imageUrl,
        isPublished: detail.isPublished,
        targetAudience: detail.targetAudience,
      });
    } catch (error) {
      console.error("Error while loading announcement detail:", error);
      setFormState({
        title: item.title,
        body: item.body,
        imageUrl: item.imageUrl,
        isPublished: item.isPublished,
        targetAudience: item.targetAudience,
      });
      setErrorMessage("Nie udalo sie pobrac pelnej tresci komunikatu.");
    }
  }, []);

  const startCreate = useCallback(() => {
    setSelectedId(null);
    setFormState(emptyForm);
    setSuccessMessage("");
    setErrorMessage("");
  }, []);

  const updateField = useCallback(
    <TKey extends keyof CreatePortalAnnouncementRequest>(
      field: TKey,
      value: CreatePortalAnnouncementRequest[TKey],
    ) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const save = useCallback(async () => {
    if (!formState.title.trim() || !formState.body.trim()) {
      setErrorMessage("Uzupelnij tytul i tresc komunikatu.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (selectedId === null) {
        const created = await portalContentApi.createAnnouncement(formState);
        setSelectedId(created.id);
        setSuccessMessage("Komunikat utworzony.");
        if (page === 1) {
          setReloadToken((token) => token + 1);
        } else {
          setPage(1);
        }
      } else {
        const request: UpdatePortalAnnouncementRequest = { id: selectedId, ...formState };
        await portalContentApi.updateAnnouncement(request);
        setSuccessMessage("Komunikat zapisany.");
        setReloadToken((token) => token + 1);
      }
    } catch (error) {
      console.error("Error while saving announcement:", error);
      setErrorMessage("Nie udalo sie zapisac komunikatu.");
    } finally {
      setIsSaving(false);
    }
  }, [formState, page, selectedId]);

  const attachImage = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setFormState((current) => ({
        ...current,
        imageUrl: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  }, []);

  const clearImage = useCallback(() => {
    setFormState((current) => ({ ...current, imageUrl: "" }));
  }, []);

  const remove = useCallback(async () => {
    if (selectedId === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac ten komunikat?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await portalContentApi.deleteAnnouncement(selectedId);
      startCreate();
      setSuccessMessage("Komunikat usuniety.");
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadToken((token) => token + 1);
      }
    } catch (error) {
      console.error("Error while deleting announcement:", error);
      setErrorMessage("Nie udalo sie usunac komunikatu.");
    } finally {
      setIsSaving(false);
    }
  }, [items.length, page, selectedId, startCreate]);

  return {
    errorMessage,
    attachImage,
    clearImage,
    formState,
    isLoading,
    isSaving,
    items,
    loadItems: () => setReloadToken((token) => token + 1),
    page,
    remove,
    save,
    selectItem,
    selectedId,
    setPage,
    startCreate,
    successMessage,
    totalCount,
    totalPages,
    updateField,
  };
}
