import AdminPageLayout from "@/components/common/AdminPageLayout";
import EntityTable from "@/components/common/EntityTable";
import { textColumn } from "@/components/common/entityTableColumns";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import { useSyllabusTemplatePage } from "@/features/syllabus-template/hooks/useSyllabusTemplatePage";
import {
  SYLLABUS_SECTION_KIND_LABELS,
  type GradingScaleBand,
  type SyllabusDefaultRule,
  type SyllabusSectionDefinition,
} from "@/features/syllabus-template/types/syllabusTemplate";

const TABS = [
  { key: "sections", label: "Sekcje" },
  { key: "scale", label: "Skala ocen" },
  { key: "rules", label: "Reguły zaliczenia" },
] as const;

export default function SyllabusTemplatePage() {
  const page = useSyllabusTemplatePage();
  const showForm =
    page.isCreating ||
    (page.activeTab === "sections" && page.selectedSectionId !== null) ||
    (page.activeTab === "scale" && page.selectedBandId !== null) ||
    (page.activeTab === "rules" && page.selectedRuleId !== null);

  return (
    <AdminPageLayout
      title="Szablon sylabusa"
      description="Stałe sekcje, skala ocen i domyślne reguły zaliczenia widoczne studentom w modalu sylabusa."
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.isCreating ? "Nowa pozycja" : "Edycja"}
      listTitle={
        page.activeTab === "sections"
          ? "Sekcje akordeonu"
          : page.activeTab === "scale"
            ? "Progi skali ocen"
            : "Domyślne reguły zaliczenia"
      }
      filters={
        <div className="filters-stack">
          <div className="editor-tabs" role="tablist" aria-label="Szablon sylabusa">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                className={`editor-tab ${page.activeTab === tab.key ? "is-active" : ""}`}
                onClick={() => page.setActiveTab(tab.key)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="actions-row filters-actions-row">
            <Button onClick={page.handleCreate} disabled={page.isSaving}>
              Dodaj
            </Button>
            <Button onClick={() => void page.load()}>Odśwież</Button>
          </div>
        </div>
      }
      list={
        page.activeTab === "sections" ? (
          <EntityTable
            columns={[
              textColumn<SyllabusSectionDefinition, "id">("sortOrder", "Kolejność", (item) => item.sortOrder),
              textColumn<SyllabusSectionDefinition, "id">("title", "Tytuł", (item) => item.title),
              textColumn<SyllabusSectionDefinition, "id">(
                "kind",
                "Typ",
                (item) => SYLLABUS_SECTION_KIND_LABELS[item.kind],
              ),
              textColumn<SyllabusSectionDefinition, "id">(
                "enabled",
                "Widoczna",
                (item) => (item.isEnabled ? "Tak" : "Nie"),
              ),
            ]}
            getRowId={(item) => item.id}
            isLoading={page.isLoading}
            items={page.sections}
            onSelectRow={page.fillSection}
            onSortChange={() => undefined}
            selectedRowId={page.selectedSectionId}
            sortDirection="asc"
            sortKey="id"
          />
        ) : page.activeTab === "scale" ? (
          <EntityTable
            columns={[
              textColumn<GradingScaleBand, "id">("from", "Od", (item) => item.pointsFrom),
              textColumn<GradingScaleBand, "id">("to", "Do", (item) => item.pointsTo),
              textColumn<GradingScaleBand, "id">("grade", "Ocena", (item) => item.gradeValue),
              textColumn<GradingScaleBand, "id">("label", "Etykieta", (item) => item.shortLabel),
              textColumn<GradingScaleBand, "id">("ects", "ECTS", (item) => item.ectsEquivalent || "—"),
            ]}
            getRowId={(item) => item.id}
            isLoading={page.isLoading}
            items={page.bands}
            onSelectRow={page.fillBand}
            onSortChange={() => undefined}
            selectedRowId={page.selectedBandId}
            sortDirection="asc"
            sortKey="id"
          />
        ) : (
          <EntityTable
            columns={[
              textColumn<SyllabusDefaultRule, "id">("sortOrder", "Kolejność", (item) => item.sortOrder),
              textColumn<SyllabusDefaultRule, "id">("text", "Treść", (item) => item.text),
            ]}
            getRowId={(item) => item.id}
            isLoading={page.isLoading}
            items={page.rules}
            onSelectRow={page.fillRule}
            onSortChange={() => undefined}
            selectedRowId={page.selectedRuleId}
            sortDirection="asc"
            sortKey="id"
          />
        )
      }
      details={
        !showForm ? (
          <div className="empty-box">Wybierz pozycję z listy albo dodaj nową.</div>
        ) : page.activeTab === "sections" ? (
          <div className="details-form">
            <Input
              id="syllabusSectionTitle"
              label="Tytuł sekcji"
              onValueChange={page.setSectionTitle}
              value={page.sectionTitle}
            />
            <Input
              id="syllabusSectionSort"
              label="Kolejność"
              onValueChange={page.setSectionSortOrder}
              type="number"
              value={page.sectionSortOrder}
            />
            <Checkbox
              checked={page.sectionEnabled}
              id="syllabusSectionEnabled"
              label="Widoczna w sylabusie"
              onCheckedChange={page.setSectionEnabled}
            />
            {page.selectedSection?.isSystem ? (
              <p className="home-section-subtitle">Sekcja systemowa — można ją wyłączyć, ale nie usunąć.</p>
            ) : null}
            <div className="actions-row">
              <Button disabled={page.isSaving} onClick={() => void page.handleSave()} variant="success">
                {page.isSaving ? "Zapisywanie..." : "Zapisz"}
              </Button>
              <Button disabled={page.isSaving} onClick={page.handleCancel} variant="secondary">
                Anuluj
              </Button>
              {page.selectedSectionId && !page.selectedSection?.isSystem ? (
                <Button disabled={page.isSaving} onClick={() => void page.handleDelete()} variant="danger">
                  Usuń
                </Button>
              ) : null}
            </div>
          </div>
        ) : page.activeTab === "scale" ? (
          <div className="details-form">
            <Input id="bandFrom" label="Punkty od" onValueChange={page.setBandFrom} value={page.bandFrom} />
            <Input id="bandTo" label="Punkty do" onValueChange={page.setBandTo} value={page.bandTo} />
            <Input id="bandGrade" label="Ocena" onValueChange={page.setBandGrade} value={page.bandGrade} />
            <Input id="bandLabel" label="Etykieta" onValueChange={page.setBandLabel} value={page.bandLabel} />
            <Input id="bandEcts" label="Odpowiednik ECTS" onValueChange={page.setBandEcts} value={page.bandEcts} />
            <Input id="bandNlu" label="Odpowiednik NLU" onValueChange={page.setBandNlu} value={page.bandNlu} />
            <Input
              id="bandSort"
              label="Kolejność"
              onValueChange={page.setBandSortOrder}
              type="number"
              value={page.bandSortOrder}
            />
            <div className="actions-row">
              <Button disabled={page.isSaving} onClick={() => void page.handleSave()} variant="success">
                {page.isSaving ? "Zapisywanie..." : "Zapisz"}
              </Button>
              <Button disabled={page.isSaving} onClick={page.handleCancel} variant="secondary">
                Anuluj
              </Button>
              {page.selectedBandId ? (
                <Button disabled={page.isSaving} onClick={() => void page.handleDelete()} variant="danger">
                  Usuń
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="details-form">
            <Input id="ruleText" label="Treść reguły" onValueChange={page.setRuleText} value={page.ruleText} />
            <Input
              id="ruleSort"
              label="Kolejność"
              onValueChange={page.setRuleSortOrder}
              type="number"
              value={page.ruleSortOrder}
            />
            <div className="actions-row">
              <Button disabled={page.isSaving} onClick={() => void page.handleSave()} variant="success">
                {page.isSaving ? "Zapisywanie..." : "Zapisz"}
              </Button>
              <Button disabled={page.isSaving} onClick={page.handleCancel} variant="secondary">
                Anuluj
              </Button>
              {page.selectedRuleId ? (
                <Button disabled={page.isSaving} onClick={() => void page.handleDelete()} variant="danger">
                  Usuń
                </Button>
              ) : null}
            </div>
          </div>
        )
      }
    />
  );
}
