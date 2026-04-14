import { useCallback, useEffect, useRef, useState } from "react";

interface UseSelectedEntityOptions<TEntity, TFormState, TId> {
  emptyFormState: TFormState;
  getId: (entity: TEntity) => TId;
  toFormState: (entity: TEntity) => TFormState;
}

export function useSelectedEntity<TEntity, TFormState, TId>({
  emptyFormState,
  getId,
  toFormState,
}: UseSelectedEntityOptions<TEntity, TFormState, TId>) {
  const [selectedId, setSelectedIdState] = useState<TId | null>(null);
  const [formState, setFormState] = useState<TFormState>(emptyFormState);
  const selectedIdRef = useRef<TId | null>(null);
  const optionsRef = useRef({
    emptyFormState,
    getId,
    toFormState,
  });

  useEffect(() => {
    optionsRef.current = {
      emptyFormState,
      getId,
      toFormState,
    };
  }, [emptyFormState, getId, toFormState]);

  const setSelectedId = useCallback((nextSelectedId: TId | null) => {
    selectedIdRef.current = nextSelectedId;
    setSelectedIdState(nextSelectedId);
  }, []);

  const selectEntity = useCallback(
    (entity: TEntity) => {
      setSelectedId(optionsRef.current.getId(entity));
      setFormState(optionsRef.current.toFormState(entity));
    },
    [setSelectedId]
  );

  const resetSelection = useCallback(() => {
    setSelectedId(null);
    setFormState(optionsRef.current.emptyFormState);
  }, [setSelectedId]);

  const syncSelection = useCallback(
    (entities: TEntity[]) => {
      if (entities.length === 0) {
        resetSelection();
        return null;
      }

      const selectedEntity =
        entities.find(
          (entity) => optionsRef.current.getId(entity) === selectedIdRef.current
        ) ?? entities[0];

      setSelectedId(optionsRef.current.getId(selectedEntity));
      setFormState(optionsRef.current.toFormState(selectedEntity));

      return selectedEntity;
    },
    [resetSelection, setSelectedId]
  );

  const restoreFormState = useCallback(
    (entities: TEntity[]) => {
      const selectedEntity = entities.find(
        (entity) => optionsRef.current.getId(entity) === selectedIdRef.current
      );

      if (selectedEntity) {
        setFormState(optionsRef.current.toFormState(selectedEntity));
        return selectedEntity;
      }

      setFormState(optionsRef.current.emptyFormState);
      return null;
    },
    []
  );

  return {
    formState,
    selectedId,
    restoreFormState,
    resetSelection,
    selectEntity,
    setFormState,
    setSelectedId,
    syncSelection,
  };
}
