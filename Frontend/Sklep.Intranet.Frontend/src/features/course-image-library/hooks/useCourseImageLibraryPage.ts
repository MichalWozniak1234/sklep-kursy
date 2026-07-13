import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import type { Category } from "@/features/categories/types/category";
import { courseImageLibraryApi } from "@/features/course-image-library/api/courseImageLibraryApi";
import { getCourseImageLibraryApiErrorMessage } from "@/features/course-image-library/mappers/courseImageLibraryMappers";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { useCrudActions } from "@/hooks/useCrudActions";

export function useCourseImageLibraryPage() {
  const [images, setImages] = useState<CourseImageLibraryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedImage, setSelectedImage] = useState<CourseImageLibraryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const loadImages = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const categoryId = selectedCategoryId ? Number(selectedCategoryId) : null;
      const data = await courseImageLibraryApi.getList(categoryId);
      setImages(data);
      setSelectedImage((current) =>
        current ? data.find((image) => image.id === current.id) ?? null : null
      );
      return data;
    } catch (error) {
      console.error("Error while loading course image library:", error);
      setErrorMessage("Nie udalo sie pobrac galerii zdjec kursow.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategoryId]);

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

  const filteredImages = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return images;
    }

    return images.filter((image) =>
      [image.fileName, image.categoryName]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [images, searchText]);

  const handleUpload = useCallback(
    async (file: File, categoryId: string) => {
      const parsedCategoryId = Number(categoryId);
      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        setErrorMessage("Wybierz kategorie zdjecia.");
        return;
      }

      setIsUploading(true);
      setErrorMessage("");
      setSuccessMessage("");

      try {
        const uploadedImage = await courseImageLibraryApi.upload(parsedCategoryId, file);
        setImages((current) => [uploadedImage, ...current]);
        setSelectedImage(uploadedImage);
        setSuccessMessage("Zdjecie zostalo dodane do galerii.");
      } catch (error) {
        setErrorMessage(
          getCourseImageLibraryApiErrorMessage(error, "Nie udalo sie dodac zdjecia.")
        );
      } finally {
        setIsUploading(false);
      }
    },
    []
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
      setImages((current) => current.filter((image) => image.id !== selectedImage.id));
      setSelectedImage(null);
    }
  }, [executeCrudAction, selectedImage]);

  const handleSave = useCallback(
    async (categoryId: string, isActive: boolean) => {
      if (!selectedImage) {
        return;
      }

      const parsedCategoryId = Number(categoryId);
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
    filteredImages,
    handleDelete,
    handleSave,
    handleUpload,
    isLoading,
    isSaving,
    isUploading,
    loadImages,
    searchText,
    selectedCategoryId,
    selectedImage,
    setSearchText,
    setSelectedCategoryId,
    setSelectedImage,
    successMessage,
  };
}
