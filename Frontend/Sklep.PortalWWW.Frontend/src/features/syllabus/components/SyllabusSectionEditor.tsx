import type { ReactNode } from "react";
import {
  SyllabusSectionKind,
  emptyContentForKind,
  formatGradeValue,
  sumPointRows,
  type CourseSyllabus,
  type CourseSyllabusSection,
  type SyllabusAssessmentContent,
  type SyllabusEctsContent,
  type SyllabusLiteratureContent,
  type SyllabusOutcomesContent,
  type SyllabusProgramContent,
  type SyllabusRichTextContent,
  type SyllabusSectionContent,
  type SyllabusTeachingMethodsContent,
  type SyllabusTeachingToolsContent,
} from "@/features/syllabus/types/syllabus";

type TableVariant = "ects" | "code" | "literature" | "tools" | "points" | "named";

function asContent<T>(content: SyllabusSectionContent, kind: SyllabusSectionKind): T {
  return (content ?? emptyContentForKind(kind)) as T;
}

function replaceAt<T>(items: T[], index: number, next: T): T[] {
  return items.map((item, itemIndex) => (itemIndex === index ? next : item));
}

function removeAt<T>(items: T[], index: number): T[] {
  return items.filter((_, itemIndex) => itemIndex !== index);
}

function splitLines(value: string): string[] {
  return value.split("\n");
}

function parseNumericInput(value: string): number {
  if (value.trim() === "") {
    return 0;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function NumericInput({
  ariaLabel,
  onChange,
  step,
  value,
}: {
  ariaLabel: string;
  onChange: (value: number) => void;
  step?: string;
  value: number;
}) {
  return (
    <input
      aria-label={ariaLabel}
      className="syllabus-input--numeric"
      inputMode="decimal"
      min={0}
      onChange={(event) => onChange(parseNumericInput(event.target.value))}
      step={step}
      type="number"
      value={value === 0 ? "" : value}
    />
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="syllabus-field">
      <span className="syllabus-field__meta">
        <span className="syllabus-field__label">{label}</span>
        {hint ? <span className="syllabus-field__hint">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button aria-label={label} className="syllabus-icon-btn" onClick={onClick} type="button">
      <i className="bi bi-trash3" aria-hidden="true" />
    </button>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="syllabus-add-btn" onClick={onClick} type="button">
      <i className="bi bi-plus-lg" aria-hidden="true" />
      {label}
    </button>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return <h3 className="syllabus-editor-subtitle">{children}</h3>;
}

function EditorTable({
  columns,
  variant,
  children,
}: {
  columns: string[];
  variant: TableVariant;
  children: ReactNode;
}) {
  return (
    <div className={`syllabus-editor-table syllabus-editor-table--${variant}`}>
      <div className="syllabus-editor-table__head">
        {columns.map((column) => (
          <span key={column}>{column}</span>
        ))}
        <span className="syllabus-editor-table__action-head" />
      </div>
      <div className="syllabus-editor-table__body">{children}</div>
    </div>
  );
}

function EditorRow({ children }: { children: ReactNode }) {
  return <div className="syllabus-editor-table__row">{children}</div>;
}

function EditorBlock({ children }: { children: ReactNode }) {
  return <div className="syllabus-editor-table__block">{children}</div>;
}

export default function SyllabusSectionEditor({
  section,
  syllabus,
  onChange,
}: {
  section: CourseSyllabusSection;
  syllabus: CourseSyllabus;
  onChange: (content: SyllabusSectionContent) => void;
}) {
  if (section.kind === SyllabusSectionKind.EctsBreakdown) {
    const content = asContent<SyllabusEctsContent>(section.content, section.kind);
    const totalHours = content.rows.reduce((sum, row) => sum + (Number(row.hours) || 0), 0);

    return (
      <div className="syllabus-editor-stack">
        <Field hint="Wyświetlana nad tabelą godzin." label="Nazwa modułu">
          <input
            onChange={(event) => onChange({ ...content, moduleLabel: event.target.value })}
            placeholder="np. Moduł przedmiotowy"
            value={content.moduleLabel}
          />
        </Field>
        <EditorTable columns={["Forma aktywności", "Średnia liczba godzin"]} variant="ects">
          {content.rows.map((row, index) => (
            <EditorRow key={index}>
              <input
                aria-label="Forma aktywności"
                onChange={(event) =>
                  onChange({
                    ...content,
                    rows: replaceAt(content.rows, index, { ...row, activity: event.target.value }),
                  })
                }
                placeholder="np. Udział w wykładach"
                value={row.activity}
              />
              <NumericInput
                ariaLabel="Średnia liczba godzin"
                onChange={(hours) =>
                  onChange({
                    ...content,
                    rows: replaceAt(content.rows, index, { ...row, hours }),
                  })
                }
                value={row.hours}
              />
              <RemoveButton
                label="Usuń aktywność"
                onClick={() => onChange({ ...content, rows: removeAt(content.rows, index) })}
              />
            </EditorRow>
          ))}
        </EditorTable>
        <div className="syllabus-editor-toolbar">
          <AddButton
            label="Dodaj aktywność"
            onClick={() => onChange({ ...content, rows: [...content.rows, { activity: "", hours: 0 }] })}
          />
          <p className="syllabus-editor-total">Suma godzin: {totalHours}</p>
        </div>
        <Field hint="Opcjonalne objaśnienie pod tabelą." label="Uwagi">
          <textarea
            onChange={(event) => onChange({ ...content, notes: event.target.value })}
            placeholder="Dodatkowe informacje o nakładzie pracy"
            rows={3}
            value={content.notes}
          />
        </Field>
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.LiteratureList) {
    const content = asContent<SyllabusLiteratureContent>(section.content, section.kind);
    return (
      <div className="syllabus-editor-stack">
        <EditorTable columns={["Opis publikacji"]} variant="literature">
          {content.items.map((item, index) => (
            <EditorRow key={index}>
              <input
                aria-label={`Pozycja literatury ${index + 1}`}
                onChange={(event) =>
                  onChange({ items: replaceAt(content.items, index, event.target.value) })
                }
                placeholder="Autor, tytuł, wydawnictwo, rok"
                value={item}
              />
              <RemoveButton
                label="Usuń pozycję"
                onClick={() => onChange({ items: removeAt(content.items, index) })}
              />
            </EditorRow>
          ))}
        </EditorTable>
        <AddButton label="Dodaj pozycję" onClick={() => onChange({ items: [...content.items, ""] })} />
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.LearningOutcomes) {
    const content = asContent<SyllabusOutcomesContent>(section.content, section.kind);
    return (
      <div className="syllabus-editor-stack">
        <EditorTable columns={["Kod", "Opis efektu uczenia się"]} variant="code">
          {content.items.map((item, index) => (
            <EditorRow key={index}>
              <input
                aria-label="Kod efektu"
                onChange={(event) =>
                  onChange({
                    items: replaceAt(content.items, index, { ...item, code: event.target.value }),
                  })
                }
                placeholder="EK1"
                value={item.code}
              />
              <textarea
                aria-label="Opis efektu uczenia się"
                onChange={(event) =>
                  onChange({
                    items: replaceAt(content.items, index, {
                      ...item,
                      description: event.target.value,
                    }),
                  })
                }
                placeholder="Student potrafi…"
                rows={2}
                value={item.description}
              />
              <RemoveButton
                label="Usuń efekt"
                onClick={() => onChange({ items: removeAt(content.items, index) })}
              />
            </EditorRow>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj efekt"
          onClick={() => onChange({ items: [...content.items, { code: "", description: "" }] })}
        />
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.ProgramContent) {
    const content = asContent<SyllabusProgramContent>(section.content, section.kind);
    return (
      <div className="syllabus-editor-stack">
        <EditorTable columns={["Kod", "Opis efektu uczenia się"]} variant="code">
          {content.rows.map((row, index) => (
            <EditorBlock key={index}>
              <EditorRow>
                <input
                  aria-label="Kod treści"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, { ...row, code: event.target.value }),
                    })
                  }
                  placeholder="EK1"
                  value={row.code}
                />
                <textarea
                  aria-label="Opis efektu uczenia się"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, {
                        ...row,
                        description: event.target.value,
                      }),
                    })
                  }
                  placeholder="Efekt, do którego odnoszą się treści"
                  rows={2}
                  value={row.description}
                />
                <RemoveButton
                  label="Usuń wiersz treści"
                  onClick={() => onChange({ ...content, rows: removeAt(content.rows, index) })}
                />
              </EditorRow>
              <Field hint="Każda treść w nowej linii." label="Jakie treści odnoszą się do tego efektu">
                <textarea
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, {
                        ...row,
                        contents: splitLines(event.target.value),
                      }),
                    })
                  }
                  placeholder={"Wprowadzenie do tematu\nĆwiczenia praktyczne"}
                  rows={3}
                  value={row.contents.join("\n")}
                />
              </Field>
            </EditorBlock>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj wiersz treści"
          onClick={() =>
            onChange({
              ...content,
              rows: [...content.rows, { code: "", description: "", contents: [""] }],
            })
          }
        />
        <Field hint="Każdy temat w nowej linii." label="Tematy realizowane na zajęciach">
          <textarea
            onChange={(event) => onChange({ ...content, topics: splitLines(event.target.value) })}
            placeholder={"Temat 1\nTemat 2"}
            rows={5}
            value={content.topics.join("\n")}
          />
        </Field>
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingMethods) {
    const content = asContent<SyllabusTeachingMethodsContent>(section.content, section.kind);
    return (
      <div className="syllabus-editor-stack">
        <EditorTable columns={["Kod", "Opis efektu"]} variant="code">
          {content.rows.map((row, index) => (
            <EditorBlock key={index}>
              <EditorRow>
                <input
                  aria-label="Kod metod"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, { ...row, code: event.target.value }),
                    })
                  }
                  placeholder="EK1"
                  value={row.code}
                />
                <textarea
                  aria-label="Opis efektu"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, {
                        ...row,
                        description: event.target.value,
                      }),
                    })
                  }
                  placeholder="Efekt, który osiągamy tymi metodami"
                  rows={2}
                  value={row.description}
                />
                <RemoveButton
                  label="Usuń wiersz metod"
                  onClick={() => onChange({ ...content, rows: removeAt(content.rows, index) })}
                />
              </EditorRow>
              <Field hint="Każda metoda w nowej linii." label="Jakie metody stosujesz, aby osiągnąć efekt?">
                <textarea
                  onChange={(event) =>
                    onChange({
                      ...content,
                      rows: replaceAt(content.rows, index, {
                        ...row,
                        methods: splitLines(event.target.value),
                      }),
                    })
                  }
                  placeholder={"Wykład problemowy\nDyskusja"}
                  rows={3}
                  value={row.methods.join("\n")}
                />
              </Field>
            </EditorBlock>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj wiersz metod"
          onClick={() =>
            onChange({
              ...content,
              rows: [...content.rows, { code: "", description: "", methods: [""] }],
            })
          }
        />

        <SectionHeading>Opisy metod</SectionHeading>
        <EditorTable columns={["Nazwa metody", "Opis"]} variant="named">
          {content.definitions.map((definition, index) => (
            <EditorRow key={index}>
              <input
                aria-label="Nazwa metody"
                onChange={(event) =>
                  onChange({
                    ...content,
                    definitions: replaceAt(content.definitions, index, {
                      ...definition,
                      name: event.target.value,
                    }),
                  })
                }
                placeholder="np. Case study"
                value={definition.name}
              />
              <textarea
                aria-label="Opis metody"
                onChange={(event) =>
                  onChange({
                    ...content,
                    definitions: replaceAt(content.definitions, index, {
                      ...definition,
                      html: event.target.value,
                    }),
                  })
                }
                placeholder="Krótki opis metody dydaktycznej"
                rows={2}
                value={definition.html}
              />
              <RemoveButton
                label="Usuń opis metody"
                onClick={() =>
                  onChange({ ...content, definitions: removeAt(content.definitions, index) })
                }
              />
            </EditorRow>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj opis metody"
          onClick={() =>
            onChange({
              ...content,
              definitions: [...content.definitions, { name: "", html: "" }],
            })
          }
        />
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingTools) {
    const content = asContent<SyllabusTeachingToolsContent>(section.content, section.kind);
    return (
      <div className="syllabus-editor-stack">
        <EditorTable columns={["Nazwa", "Kategoria", "Opis"]} variant="tools">
          {content.items.map((item, index) => (
            <EditorRow key={index}>
              <input
                aria-label="Nazwa narzędzia"
                onChange={(event) =>
                  onChange({
                    items: replaceAt(content.items, index, { ...item, name: event.target.value }),
                  })
                }
                placeholder="np. Moodle"
                value={item.name}
              />
              <input
                aria-label="Kategoria narzędzia"
                onChange={(event) =>
                  onChange({
                    items: replaceAt(content.items, index, {
                      ...item,
                      category: event.target.value,
                    }),
                  })
                }
                placeholder="np. Platforma e-learningowa"
                value={item.category}
              />
              <input
                aria-label="Opis narzędzia"
                onChange={(event) =>
                  onChange({
                    items: replaceAt(content.items, index, {
                      ...item,
                      description: event.target.value,
                    }),
                  })
                }
                placeholder="Do czego służy na zajęciach"
                value={item.description}
              />
              <RemoveButton
                label="Usuń narzędzie"
                onClick={() => onChange({ items: removeAt(content.items, index) })}
              />
            </EditorRow>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj narzędzie"
          onClick={() =>
            onChange({ items: [...content.items, { name: "", category: "", description: "" }] })
          }
        />
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.Assessment) {
    const content = asContent<SyllabusAssessmentContent>(section.content, section.kind);
    const total = sumPointRows(content.pointRows);

    return (
      <div className="syllabus-editor-stack">
        <Field hint="np. zaliczenie na ocenę albo egzamin." label="Forma zaliczenia">
          <input
            onChange={(event) => onChange({ ...content, creditForm: event.target.value })}
            placeholder="np. Zaliczenie na ocenę"
            value={content.creditForm}
          />
        </Field>

        <SectionHeading>Weryfikacja efektów uczenia się</SectionHeading>
        <EditorTable columns={["Kod", "Opis efektu uczenia się"]} variant="code">
          {content.outcomeAssessments.map((item, index) => (
            <EditorBlock key={index}>
              <EditorRow>
                <input
                  aria-label="Kod efektu"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      outcomeAssessments: replaceAt(content.outcomeAssessments, index, {
                        ...item,
                        code: event.target.value,
                      }),
                    })
                  }
                  placeholder="EK1"
                  value={item.code}
                />
                <textarea
                  aria-label="Opis efektu uczenia się"
                  onChange={(event) =>
                    onChange({
                      ...content,
                      outcomeAssessments: replaceAt(content.outcomeAssessments, index, {
                        ...item,
                        description: event.target.value,
                      }),
                    })
                  }
                  placeholder="Efekt, który weryfikujemy"
                  rows={2}
                  value={item.description}
                />
                <RemoveButton
                  label="Usuń efekt"
                  onClick={() =>
                    onChange({
                      ...content,
                      outcomeAssessments: removeAt(content.outcomeAssessments, index),
                    })
                  }
                />
              </EditorRow>
              <Field hint="Każda metoda w nowej linii." label="Jak sprawdzamy osiągnięcie efektu?">
                <textarea
                  onChange={(event) =>
                    onChange({
                      ...content,
                      outcomeAssessments: replaceAt(content.outcomeAssessments, index, {
                        ...item,
                        methods: splitLines(event.target.value),
                      }),
                    })
                  }
                  placeholder={"Kolokwium\nProjekt"}
                  rows={3}
                  value={item.methods.join("\n")}
                />
              </Field>
            </EditorBlock>
          ))}
        </EditorTable>
        <AddButton
          label="Dodaj efekt do weryfikacji"
          onClick={() =>
            onChange({
              ...content,
              outcomeAssessments: [
                ...content.outcomeAssessments,
                { code: "", description: "", methods: [""] },
              ],
            })
          }
        />

        <SectionHeading>Punktacja</SectionHeading>
        <EditorTable columns={["Typ zajęć", "Technika", "Opis", "Punkty"]} variant="points">
          {content.pointRows.map((row, index) => (
            <EditorRow key={index}>
              <input
                aria-label="Typ zajęć"
                onChange={(event) =>
                  onChange({
                    ...content,
                    pointRows: replaceAt(content.pointRows, index, {
                      ...row,
                      classesType: event.target.value,
                    }),
                  })
                }
                placeholder="Wykład / Ćwiczenia"
                value={row.classesType}
              />
              <input
                aria-label="Technika"
                onChange={(event) =>
                  onChange({
                    ...content,
                    pointRows: replaceAt(content.pointRows, index, {
                      ...row,
                      technique: event.target.value,
                    }),
                  })
                }
                placeholder="np. Kolokwium"
                value={row.technique}
              />
              <input
                aria-label="Opis punktacji"
                onChange={(event) =>
                  onChange({
                    ...content,
                    pointRows: replaceAt(content.pointRows, index, {
                      ...row,
                      description: event.target.value,
                    }),
                  })
                }
                placeholder="Krótki opis składowej"
                value={row.description}
              />
              <NumericInput
                ariaLabel="Punkty"
                onChange={(points) =>
                  onChange({
                    ...content,
                    pointRows: replaceAt(content.pointRows, index, { ...row, points }),
                  })
                }
                step="0.5"
                value={row.points}
              />
              <RemoveButton
                label="Usuń wiersz punktacji"
                onClick={() => onChange({ ...content, pointRows: removeAt(content.pointRows, index) })}
              />
            </EditorRow>
          ))}
        </EditorTable>
        <div className="syllabus-editor-toolbar">
          <AddButton
            label="Dodaj wiersz punktacji"
            onClick={() =>
              onChange({
                ...content,
                pointRows: [
                  ...content.pointRows,
                  { classesType: "", technique: "", description: "", points: 0 },
                ],
              })
            }
          />
          <p className="syllabus-editor-total">
            Suma punktów: {total.toLocaleString("pl-PL", { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="syllabus-editor-rules">
          <Field hint="Każda reguła w nowej linii." label="Reguły zaliczenia">
            <textarea
              onChange={(event) => onChange({ ...content, rules: splitLines(event.target.value) })}
              placeholder="Warunki zaliczenia przedmiotu"
              rows={6}
              value={content.rules.join("\n")}
            />
          </Field>
          {syllabus.defaultRules.length > 0 ? (
            <button
              className="btn btn-outline"
              onClick={() => onChange({ ...content, rules: syllabus.defaultRules })}
              type="button"
            >
              Wstaw reguły z szablonu
            </button>
          ) : null}
        </div>

        {syllabus.gradingScale.length > 0 ? (
          <div className="syllabus-scale-preview">
            <SectionHeading>Skala ocen (szablon, tylko do odczytu)</SectionHeading>
            <div className="syllabus-table-wrap">
              <table className="syllabus-table">
                <thead>
                  <tr>
                    <th>Od</th>
                    <th>Do</th>
                    <th>Ocena</th>
                    <th>ECTS</th>
                    <th>NLU</th>
                  </tr>
                </thead>
                <tbody>
                  {syllabus.gradingScale.map((band) => (
                    <tr key={band.id}>
                      <td>{band.pointsFrom}</td>
                      <td>{band.pointsTo}</td>
                      <td>
                        {formatGradeValue(band.gradeValue)} {band.shortLabel}
                      </td>
                      <td>{band.ectsEquivalent || "—"}</td>
                      <td>{band.nluEquivalent || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  const content = asContent<SyllabusRichTextContent>(section.content, section.kind);
  return (
    <Field hint="Możesz wkleić zwykły tekst albo prosty HTML." label="Treść sekcji">
      <textarea
        onChange={(event) => onChange({ html: event.target.value })}
        placeholder="Treść widoczna studentom w tej sekcji sylabusa"
        rows={8}
        value={content.html}
      />
    </Field>
  );
}
