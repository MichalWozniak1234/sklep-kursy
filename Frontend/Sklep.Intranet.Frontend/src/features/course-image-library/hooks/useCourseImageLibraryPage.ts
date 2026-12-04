import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import type { Category } from "@/features/categories/types/category";
import { courseImageLibraryApi } from "@/features/course-image-library/api/courseImageLibraryApi";
import { getCourseImageLibraryApiErrorMessage } from "@/features/course-image-library/mappers/courseImageLibraryMappers";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { useCrudActions } from "@/hooks/useCrudActions";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useCourseImageLibraryPage() {
  const [images, setImages] = useState<CourseImageLibraryItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryIdState] = useState("");
  const [searchText, setSearchTextState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState<CourseImageLibraryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);

  const setSelectedCategoryId = useCallback(
    (value: string) => resetToFirstPage(() => setSelectedCategoryIdState(value)),
    [resetToFirstPage]
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);
  const categoryId = selectedCategoryId ? Number(selectedCategoryId) : null;

  const loadImages = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseImageLibraryApi.getList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        categoryId,
        sortKey: "id",
        sortDirection: "desc",
      });
      setImages(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading course image library:", error);
      setImages(emptyPagedResult<CourseImageLibraryItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac galerii zdjec kursow.");
    } finally {
      setIsLoading(false);
    }
  }, [categoryId, page, serverSearch]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await categoryApi.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error while loading categories:", error);
      setErrorMessage("Nie udalo sie pobrac kategorii.");
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  const handleUpload = useCallback(
    async (file: File, uploadCategoryId: string) => {
      const parsedCategoryId = Number(uploadCategoryId);
      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        setErrorMessage("Wybierz kategorie zdjecia.");
        return;
      }

      setIsUploading(true);
      setErrorMessage("");
      setSuccessMessage("");

      try {
        const uploadedImage = await courseImageLibraryApi.upload(parsedCategoryId, file);
        setSelectedImage(uploadedImage);
        setSelectedCategoryIdState(String(parsedCategoryId));
        setPage(1);
        setSuccessMessage("Zdjecie zostalo dodane do galerii.");
        await loadImages();
      } catch (error) {
        setErrorMessage(
          getCourseImageLibraryApiErrorMessage(error, "Nie udalo sie dodac zdjecia.")
        );
      } finally {
        setIsUploading(false);
      }
    },
    [loadImages]
  );

  const handleDelete = useCallback(async () => {
    if (!selectedImage) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac zdjecie z galerii?");
    if (!confirmed) {
      return;
    }

    const deleted = await executeCrudAction({
      action: async () => courseImageLibraryApi.delete(selectedImage.id),
      errorMessage: "Nie udalo sie usunac zdjecia.",
      getErrorMessage: (error) =>
        getCourseImageLibraryApiErrorMessage(error, "Nie udalo sie usunac zdjecia."),
      logLabel: "deleting course image library item",
      successMessage: "Zdjecie zostalo usuniete.",
    });

    if (deleted) {
      setSelectedImage(null);
      if (images.length <= 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadImages();
      }
    }
  }, [executeCrudAction, images.length, loadImages, page, selectedImage]);

  const handleSave = useCallback(
    async (nextCategoryId: string, isActive: boolean) => {
      if (!selectedImage) {
        return;
      }

      const parsedCategoryId = Number(nextCategoryId);
      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        setErrorMessage("Wybierz kategorie zdjecia.");
        return;
      }

      const { data: savedImage, wasSuccessful } = await executeCrudActionWithResult({
        action: async () =>
          courseImageLibraryApi.update({
            id: selectedImage.id,
            categoryId: parsedCategoryId,
            isActive,
          }),
        errorMessage: "Nie udalo sie zapisac zdjecia.",
        getErrorMessage: (error) =>
          getCourseImageLibraryApiErrorMessage(error, "Nie udalo sie zapisac zdjecia."),
        logLabel: "updating course image library item",
        successMessage: "Zdjecie zostalo zapisane.",
      });

      if (!wasSuccessful || !savedImage) {
        return;
      }

      setImages((current) =>
        current.map((image) => (image.id === savedImage.id ? savedImage : image))
      );
      setSelectedImage(savedImage);
    },
    [executeCrudActionWithResult, selectedImage]
  );

  return {
    categories,
    errorMessage,
    images,
    handleDelete,
    handleSave,
    handleUpload,
    isLoading,
    isSaving,
    isUploading,
    loadImages,
    page,
    searchText,
    selectedCategoryId,
    selectedImage,
    setPage,
    setSearchText,
    setSelectedCategoryId,
    setSelectedImage,
    successMessage,
    totalCount,
  };
}
