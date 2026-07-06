import { useCallback, useEffect, useState } from "react";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import type {
  CreatePortalNewsArticleRequest,
  PortalNewsArticle,
  UpdatePortalNewsArticleRequest,
} from "@/features/portal-content/types/portalContent";

const emptyForm: CreatePortalNewsArticleRequest = {
  title: "",
  summary: "",
  body: "",
  imageUrl: "",
  isFeatured: false,
  isPublished: false,
};

export function useMarketingNewsPage() {
  const [items, setItems] = useState<PortalNewsArticle[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CreatePortalNewsArticleRequest>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await portalContentApi.getNewsArticles();
      setItems(data);
    } catch (error) {
      console.error("Error while loading news articles:", error);
      setErrorMessage("Nie udalo sie pobrac aktualnosci.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const selectItem = useCallback((item: PortalNewsArticle) => {
    setSelectedId(item.id);
    setFormState({
      title: item.title,
      summary: item.summary,
      body: item.body,
      imageUrl: item.imageUrl,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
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
    <TKey extends keyof CreatePortalNewsArticleRequest>(
      field: TKey,
      value: CreatePortalNewsArticleRequest[TKey]
    ) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const save = useCallback(async () => {
    if (!formState.title.trim() || !formState.summary.trim() || !formState.body.trim()) {
      setErrorMessage("Uzupelnij tytul, podsumowanie i tresc aktualnosci.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (selectedId === null) {
        const created = await portalContentApi.createNewsArticle(formState);
        setItems((current) => [created, ...current]);
        setSelectedId(created.id);
        setSuccessMessage("Aktualnosc utworzona.");
      } else {
        const request: UpdatePortalNewsArticleRequest = { id: selectedId, ...formState };
        const updated = await portalContentApi.updateNewsArticle(request);
        setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
        setSuccessMessage("Aktualnosc zapisana.");
      }
    } catch (error) {
      console.error("Error while saving news article:", error);
      setErrorMessage("Nie udalo sie zapisac aktualnosci.");
    } finally {
      setIsSaving(false);
    }
  }, [formState, selectedId]);

  const remove = useCallback(async () => {
    if (selectedId === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te aktualnosc?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await portalContentApi.deleteNewsArticle(selectedId);
      setItems((current) => current.filter((item) => item.id !== selectedId));
      startCreate();
      setSuccessMessage("Aktualnosc usunieta.");
    } catch (error) {
      console.error("Error while deleting news article:", error);
      setErrorMessage("Nie udalo sie usunac aktualnosci.");
    } finally {
      setIsSaving(false);
    }
  }, [selectedId, startCreate]);

  return {
    errorMessage,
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
