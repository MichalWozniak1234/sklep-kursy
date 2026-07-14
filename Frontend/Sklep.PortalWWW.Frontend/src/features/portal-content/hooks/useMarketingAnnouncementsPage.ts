import { useCallback, useEffect, useState } from "react";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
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
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CreatePortalAnnouncementRequest>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await portalContentApi.getAnnouncements();
      setItems(data);
    } catch (error) {
      console.error("Error while loading announcements:", error);
      setErrorMessage("Nie udalo sie pobrac komunikatow.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const selectItem = useCallback((item: PortalAnnouncement) => {
    setSelectedId(item.id);
    setFormState({
      title: item.title,
      body: item.body,
      imageUrl: item.imageUrl,
      isPublished: item.isPublished,
      targetAudience: item.targetAudience,
    });
    setSuccessMessage("");
    setErrorMessage("");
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
      value: CreatePortalAnnouncementRequest[TKey]
    ) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    []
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
        setItems((current) => [created, ...current]);
        setSelectedId(created.id);
        setSuccessMessage("Komunikat utworzony.");
      } else {
        const request: UpdatePortalAnnouncementRequest = { id: selectedId, ...formState };
        const updated = await portalContentApi.updateAnnouncement(request);
        setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
        setSuccessMessage("Komunikat zapisany.");
      }
    } catch (error) {
      console.error("Error while saving announcement:", error);
      setErrorMessage("Nie udalo sie zapisac komunikatu.");
    } finally {
      setIsSaving(false);
    }
  }, [formState, selectedId]);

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
      setItems((current) => current.filter((item) => item.id !== selectedId));
      startCreate();
      setSuccessMessage("Komunikat usuniety.");
    } catch (error) {
      console.error("Error while deleting announcement:", error);
      setErrorMessage("Nie udalo sie usunac komunikatu.");
    } finally {
      setIsSaving(false);
    }
  }, [selectedId, startCreate]);

  return {
    errorMessage,
    attachImage,
    clearImage,
    formState,
    isLoading,
    isSaving,
    items,
    loadItems,
    remove,
    save,
    selectItem,
    selectedId,
    startCreate,
    successMessage,
    updateField,
  };
}
