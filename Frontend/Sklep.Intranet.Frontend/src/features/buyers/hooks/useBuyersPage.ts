import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import {
  getBuyersApiErrorMessage,
  getBuyerValidationResult,
  toBuyerFormState,
  toCreateBuyerRequest,
  toUpdateBuyerRequest,
} from "@/features/buyers/mappers/buyerMappers";
import type { Buyer, BuyerListItem } from "@/features/buyers/types/buyer";
import {
  emptyBuyerFormState,
  initialBuyerFiltersState,
  numericBuyerSortKeys,
  type BuyerFormState,
  type BuyerSortDirection,
  type BuyerSortKey,
  type BuyerTab,
  type EditableBuyerField,
} from "@/features/buyers/types/buyerForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useBuyersPage() {
  const [buyers, setBuyers] = useState<BuyerListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
  const [activeTab, setActiveTab] = useState<BuyerTab>("personal");
  const [searchText, setSearchTextState] = useState(initialBuyerFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialBuyerFiltersState.searchText);
  const [statusFilter, setStatusFilterState] = useState(initialBuyerFiltersState.statusFilter);
  const [cityFilter, setCityFilterState] = useState(initialBuyerFiltersState.cityFilter);
  const [debouncedCity, setDebouncedCity] = useState(initialBuyerFiltersState.cityFilter);
  const [sortKey, setSortKey] = useState<BuyerSortKey>("id");
  const [sortDirection, setSortDirection] = useState<BuyerSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Buyer, BuyerFormState, number>({
    emptyFormState: emptyBuyerFormState,
    getId: (buyer) => buyer.id,
    toFormState: toBuyerFormState,
  });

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
  const setStatusFilter = useCallback(
    (value: string) => resetToFirstPage(() => setStatusFilterState(value)),
    [resetToFirstPage]
  );
  const setCityFilter = useCallback((value: string) => {
    setCityFilterState(value);
  }, []);

  const handleSortChange = useCallback((nextSortKey: BuyerSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericBuyerSortKeys.includes(nextSortKey) ? "desc" : "asc"
      );
      return nextSortKey;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedCity(cityFilter);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [cityFilter]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);

  const loadBuyers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await buyerApi.getBuyerList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        status: statusFilter || undefined,
        city: debouncedCity.trim() || undefined,
        sortKey,
        sortDirection,
      });
      setBuyers(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setBuyers(emptyPagedResult<BuyerListItem>().items);
      setTotalCount(0);
      setErrorMessage(getBuyersApiErrorMessage(error, "Nie udało się pobrać kupujących z API."));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedCity, page, serverSearch, sortDirection, sortKey, statusFilter]);

  useEffect(() => {
    void loadBuyers();
  }, [loadBuyers]);

  const updateField = useCallback(
    <TField extends EditableBuyerField>(field: TField, value: BuyerFormState[TField]) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };
        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getBuyerValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleSelectBuyer = useCallback(
    async (buyer: BuyerListItem) => {
      setActiveTab("personal");
      setValidationErrors({});
      setErrorMessage("");

      try {
        const buyerDetails = await buyerApi.getBuyerFormById(buyer.id);
        setSelectedBuyer(buyerDetails);
        selectEntity(buyerDetails);
      } catch (error) {
        console.error("Error while loading buyer details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow kupujacego z API.");
      }
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setActiveTab("personal");
    setValidationErrors({});
    setSelectedBuyer(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedBuyer) {
      selectEntity(selectedBuyer);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedBuyer]);

  const handleSave = useCallback(async () => {
    const validationResult = getBuyerValidationResult(formState);
    const isNewBuyer = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      if (
        validationResult.fieldErrors.firstName ||
        validationResult.fieldErrors.lastName
      ) {
        setActiveTab("personal");
      } else if (validationResult.fieldErrors.userId) {
        setActiveTab("account");
      } else if (validationResult.fieldErrors.contactEmail) {
        setActiveTab("personal");
      }
      return;
    }

    const { data: savedBuyer, wasSuccessful } = await executeCrudActionWithResult({
      action:
        isNewBuyer
          ? async () => buyerApi.createBuyer(toCreateBuyerRequest(formState))
          : async () => buyerApi.updateBuyer(toUpdateBuyerRequest(formState)),
      errorMessage: "Nie udało się zapisać kupującego.",
      getErrorMessage: (error) =>
        getBuyersApiErrorMessage(error, "Nie udało się zapisać kupującego."),
      logLabel: "saving buyer",
      successMessage: "zapisano pomyślnie",
    });

    if (!wasSuccessful || !savedBuyer) {
      return;
    }

    setValidationErrors({});
    setSelectedBuyer(savedBuyer);
    selectEntity(savedBuyer);

    if (isNewBuyer) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    await loadBuyers();
  }, [executeCrudActionWithResult, formState, loadBuyers, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć tego kupującego?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => buyerApi.deleteBuyer(formState.id!),
      errorMessage: "Nie udało się usunąć kupującego.",
      getErrorMessage: (error) =>
        getBuyersApiErrorMessage(error, "Nie udało się usunąć kupującego."),
      logLabel: "deleting buyer",
    });

    if (wasDeleted) {
      setSelectedBuyer(null);
      resetSelection();
      await loadBuyers();
    }
  }, [executeCrudAction, formState.id, loadBuyers, resetSelection]);

  return {
    activeTab,
    cityFilter,
    errorMessage,
    successMessage,
    filteredBuyers: buyers,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSelectBuyer,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadBuyers,
    page,
    searchText,
    selectedBuyer,
    selectedBuyerId: selectedId,
    setActiveTab,
    setCityFilter,
    setPage,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    totalCount,
    updateField,
    validationErrors,
  };
}
