import { useCallback, useEffect, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import {
  getBuyersApiErrorMessage,
  getBuyerValidationResult,
  toBuyerListItem,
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
  type BuyerSortKey,
  type BuyerTab,
  type EditableBuyerField,
} from "@/features/buyers/types/buyerForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const buyerSortComparators: Record<BuyerSortKey, (left: BuyerListItem, right: BuyerListItem) => number> = {
  id: (left, right) => left.id - right.id,
  fullName: (left, right) => left.fullName.localeCompare(right.fullName),
  email: (left, right) => left.email.localeCompare(right.email),
  city: (left, right) => left.city.localeCompare(right.city),
  status: (left, right) => left.status.localeCompare(right.status),
  orderCount: (left, right) => left.orderCount - right.orderCount,
  totalSpent: (left, right) => left.totalSpent - right.totalSpent,
};

export function useBuyersPage() {
  const [buyers, setBuyers] = useState<BuyerListItem[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
  const [availableAccounts, setAvailableAccounts] = useState<
    import("@/features/buyers/api/buyerApi").BuyerAccountPickerItem[]
  >([]);
  const [activeTab, setActiveTab] = useState<BuyerTab>("personal");
  const [searchText, setSearchText] = useState(initialBuyerFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(
    initialBuyerFiltersState.statusFilter
  );
  const [cityFilter, setCityFilter] = useState(initialBuyerFiltersState.cityFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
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

  const filterBuyer = useCallback(
    (buyer: BuyerListItem) => {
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
    setSort,
  } = useSortableList<BuyerListItem, BuyerSortKey>({
    compareMap: buyerSortComparators,
    filterItem: filterBuyer,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: buyers,
    numericKeys: numericBuyerSortKeys,
  });

  const loadBuyers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await buyerApi.getBuyerList();
      setBuyers(data);
      return data;
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setErrorMessage("Nie udało się pobrać kupujących z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadAvailableAccounts = useCallback(async () => {
    try {
      const accounts = await buyerApi.getAvailableAccounts();
      setAvailableAccounts(accounts);
    } catch (error) {
      console.error("Error while loading available buyer accounts:", error);
    }
  }, []);

  useEffect(() => {
    void loadBuyers();
  }, [loadBuyers]);

  useEffect(() => {
    void loadAvailableAccounts();
  }, [loadAvailableAccounts]);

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
    const savedBuyerListItem = toBuyerListItem(savedBuyer);
    setBuyers((currentBuyers) =>
      isNewBuyer
        ? [savedBuyerListItem, ...currentBuyers.filter((buyer) => buyer.id !== savedBuyer.id)]
        : currentBuyers.map((buyer) =>
            buyer.id === savedBuyer.id ? savedBuyerListItem : buyer
          )
    );

    if (isNewBuyer) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
      setAvailableAccounts((currentAccounts) =>
        currentAccounts.filter((account) => account.id !== savedBuyer.userId)
      );
    }

    setSelectedBuyer(savedBuyer);
    selectEntity(savedBuyer);
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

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
    availableAccounts,
    cityFilter,
    errorMessage,
    successMessage,
    filteredBuyers,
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
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
