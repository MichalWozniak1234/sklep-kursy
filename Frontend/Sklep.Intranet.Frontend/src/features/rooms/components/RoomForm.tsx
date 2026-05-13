import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import type { EditableRoomField, RoomFormState } from "@/features/rooms/types/roomForm";

interface RoomFormProps {
  formState: RoomFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onMoveSortDown?: () => void;
  onMoveSortUp?: () => void;
  onSave: () => void;
  onUpdateField: <TField extends EditableRoomField>(field: TField, value: RoomFormState[TField]) => void;
  validationErrors: Record<string, string>;
}

export default function RoomForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onMoveSortDown,
  onMoveSortUp,
  onSave,
  onUpdateField,
  validationErrors,
}: RoomFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.name}
        id="roomName"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />
      <Input
        error={validationErrors.capacity}
        id="roomCapacity"
        label="Pojemnosc"
        numeric
        onValueChange={(value) => onUpdateField("capacity", value)}
        value={formState.capacity}
      />
      <Input
        error={validationErrors.sortOrder}
        id="roomSortOrder"
        info="Okresla kolejnosc listy sal i rozwazania przez generator. Mozesz wpisac liczbe recznie albo uzyc przyciskow Wyzej/Nizej przy zapisanej sali. Przycisk w filtrach przelicza wszystkie sale na 10, 20, 30... wedlug biezacej kolejnosci w bazie (po SortOrder, potem nazwie)."
        label="Kolejnosc sortowania"
        numeric
        onValueChange={(value) => onUpdateField("sortOrder", value)}
        value={formState.sortOrder}
      />
      {formState.id !== null && onMoveSortUp && onMoveSortDown ? (
        <div className="actions-row">
          <Button variant="secondary" disabled={isSaving} onClick={onMoveSortUp}>
            Wyzej w kolejnosci
          </Button>
          <Button variant="secondary" disabled={isSaving} onClick={onMoveSortDown}>
            Nizej w kolejnosci
          </Button>
        </div>
      ) : null}

      <Checkbox
        checked={formState.isOnline}
        id="roomIsOnline"
        label="Sala online"
        onCheckedChange={(checked) => onUpdateField("isOnline", checked)}
      />
      <Checkbox
        checked={formState.isComputerRoom}
        id="roomIsComputerRoom"
        label="Sala komputerowa"
        onCheckedChange={(checked) => onUpdateField("isComputerRoom", checked)}
      />
      <Checkbox
        checked={formState.allowsConcurrentMeetings}
        id="roomAllowsConcurrentMeetings"
        label="Dopuszcza wspolbiezne spotkania"
        onCheckedChange={(checked) => onUpdateField("allowsConcurrentMeetings", checked)}
      />
      <Checkbox
        checked={formState.isActive}
        id="roomIsActive"
        label="Aktywna"
        onCheckedChange={(checked) => onUpdateField("isActive", checked)}
      />

      <div className="actions-row">
        <Button variant="success" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Anuluj
        </Button>
        {formState.id !== null ? (
          <Button variant="danger" onClick={onDelete} disabled={isSaving}>
            Usun
          </Button>
        ) : null}
      </div>
      <FormStatusMessage />
    </div>
  );
}
