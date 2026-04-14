import { useCallback, useEffect, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import {
  getBuyersApiErrorMessage,
  getBuyerValidationError,
  toBuyerFormState,
  toCreateBuyerRequest,
  toUpdateBuyerRequest,
} from "@/features/buyers/mappers/buyerMappers";
import type { Buyer } from "@/features/buyers/types/buyer";
import {
  emptyBuyerFormState,
  initialBuyerFiltersState,
  numericBuyerSortKeys,
  type BuyerFormState,
  type BuyerSortKey,
  type BuyerTab,
  type EditableBuyerField,
} from "@/features/buyers/types/buyerForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const buyerSortComparators: Record<BuyerSortKey, (left: Buyer, right: Buyer) => number> = {
  id: (left, right) => left.id - right.id,
  fullName: (left, right) => left.fullName.localeCompare(right.fullName),
  email: (left, right) => left.email.localeCompare(right.email),
  city: (left, right) => left.city.localeCompare(right.city),
  status: (left, right) => left.status.localeCompare(right.status),
  orderCount: (left, right) => left.orderCount - right.orderCount,
  totalSpent: (left, right) => left.totalSpent - right.totalSpent,
};

export function useBuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [activeTab, setActiveTab] = useState<BuyerTab>("personal");
  const [searchText, setSearchText] = useState(initialBuyerFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(
    initialBuyerFiltersState.statusFilter
  );
  const [cityFilter, setCityFilter] = useState(initialBuyerFiltersState.cityFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const {
    formState,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Buyer, BuyerFormState, number>({
    emptyFormState: emptyBuyerFormState,
    getId: (buyer) => buyer.id,
    toFormState: toBuyerFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage);

  const filterBuyer = useCallback(
    (buyer: Buyer) => {
      const haystack = [
        buyer.fullName,
        buyer.userName,
        buyer.email,
        buyer.city,
        buyer.status,
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || buyer.status === statusFilter;
      const matchesCity = buyer.city.toLowerCase().includes(cityFilter.toLowerCase());

      return matchesText && matchesStatus && matchesCity;
    },
    [cityFilter, searchText, statusFilter]
  );

  const {
    items: filteredBuyers,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Buyer, BuyerSortKey>({
    compareMap: buyerSortComparators,
    filterItem: filterBuyer,
    initialSortKey: "id",
    items: buyers,
    numericKeys: numericBuyerSortKeys,
  });

  const loadBuyers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await buyerApi.getAllBuyers();
      setBuyers(data);
      syncSelection(data);
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadBuyers();
  }, [loadBuyers]);

  const updateField = useCallback(
    <TField extends EditableBuyerField>(field: TField, value: BuyerFormState[TField]) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleSelectBuyer = useCallback(
    (buyer: Buyer) => {
      setActiveTab("personal");
      selectEntity(buyer);
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setActiveTab("personal");
    resetSelection();
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    restoreFormState(buyers);
  }, [buyers, restoreFormState]);

  const handleSave = useCallback(async () => {
    const validationError = getBuyerValidationError(formState);

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => buyerApi.createBuyer(toCreateBuyerRequest(formState))
          : async () => buyerApi.updateBuyer(toUpdateBuyerRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kupujacego.",
      getErrorMessage: (error) =>
        getBuyersApiErrorMessage(error, "Nie udalo sie zapisac kupujacego."),
      logLabel: "saving buyer",
    });

    if (wasSaved) {
      await loadBuyers();
    }
  }, [executeCrudAction, formState, loadBuyers]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego kupujacego?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => buyerApi.deleteBuyer(formState.id!),
      errorMessage: "Nie udalo sie usunac kupujacego.",
      getErrorMessage: (error) =>
        getBuyersApiErrorMessage(error, "Nie udalo sie usunac kupujacego."),
      logLabel: "deleting buyer",
    });

    if (wasDeleted) {
      await loadBuyers();
    }
  }, [executeCrudAction, formState.id, loadBuyers]);

  const selectedBuyer = buyers.find((buyer) => buyer.id === selectedId) ?? null;

  return {
    activeTab,
    cityFilter,
    errorMessage,
    filteredBuyers,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSelectBuyer,
    handleSortChange,
    isLoading,
    isSaving,
    loadBuyers,
    searchText,
    selectedBuyer,
    selectedBuyerId: selectedId,
    setActiveTab,
    setCityFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    updateField,
  };
}
