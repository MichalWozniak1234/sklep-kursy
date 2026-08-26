import type { ReactNode } from "react";
import {
  SyllabusSectionKind,
  formatGradeValue,
  sumPointRows,
  type CourseSyllabus,
  type CourseSyllabusSection,
  type GradingScaleBand,
  type SyllabusAssessmentContent,
  type SyllabusEctsContent,
  type SyllabusLiteratureContent,
  type SyllabusOutcomesContent,
  type SyllabusProgramContent,
  type SyllabusRichTextContent,
  type SyllabusTeachingMethodsContent,
  type SyllabusTeachingToolsContent,
} from "@/features/syllabus/types/syllabus";

function asRecord(content: unknown): Record<string, unknown> {
  return content && typeof content === "object" ? (content as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown): number {
  return typeof value === "number" ? value : Number(value) || 0;
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => asString(item)).filter(Boolean) : [];
}

function SyllabusTable({
  columns,
  rows,
  emphasizeLastRow = false,
  wideLastColumn = false,
}: {
  columns: string[];
  rows: ReactNode[][];
  emphasizeLastRow?: boolean;
  wideLastColumn?: boolean;
}) {
  const className = [
    "syllabus-table",
    emphasizeLastRow ? "syllabus-table--sum" : "",
    wideLastColumn ? "syllabus-table--wide-last" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="syllabus-table-wrap">
      <table className={className}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, index) => (
            <tr key={index}>
              {cells.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RichHtml({ html }: { html: string }) {
  if (!html.trim()) {
    return null;
  }

  if (html.includes("<")) {
    return <div className="syllabus-rich" dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return <p className="syllabus-paragraph">{html}</p>;
}

function ListBlock({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="syllabus-stack">
      {items.map((item, index) => (
        <p key={`${item}-${index}`}>{item}</p>
      ))}
    </div>
  );
}

function EctsBody({ content }: { content: SyllabusEctsContent }) {
  const sum = content.rows.reduce((total, row) => total + (Number(row.hours) || 0), 0);
  return (
    <div className="syllabus-section-body">
      {content.moduleLabel ? <p className="syllabus-module-label">{content.moduleLabel}</p> : null}
      <SyllabusTable
        columns={["Forma aktywności", "Średnia liczba godzin"]}
        emphasizeLastRow
        rows={[
          ...content.rows.map((row) => [row.activity, row.hours] as ReactNode[]),
          ["Suma godzin", sum] as ReactNode[],
        ]}
      />
      {content.notes ? (
        <div className="syllabus-notes">
          <strong>Uwagi</strong>
          <p>{content.notes}</p>
        </div>
      ) : null}
    </div>
  );
}

function AssessmentBody({
  content,
  gradingScale,
  creditForm,
}: {
  content: SyllabusAssessmentContent;
  gradingScale: GradingScaleBand[];
  creditForm: string;
}) {
  const form = content.creditForm || creditForm;
  const total = sumPointRows(content.pointRows);

  return (
    <div className="syllabus-section-body">
      {form ? (
        <p className="syllabus-credit-form">
          Forma zaliczenia przedmiotu <strong>{form}</strong>
        </p>
      ) : null}

      {content.outcomeAssessments.length > 0 ? (
        <SyllabusTable
          columns={["Kod", "Opis efektu uczenia się", "Jak sprawdzamy osiągnięcie efektu?"]}
          wideLastColumn
          rows={content.outcomeAssessments.map((item) => [
            item.code,
            item.description,
            <div className="syllabus-method-box" key={item.code}>
              {item.methods.map((method) => (
                <span key={method}>{method}</span>
              ))}
            </div>,
          ])}
        />
      ) : null}

      {content.pointRows.length > 0 ? (
        <>
          <SyllabusTable
            columns={["Typ zajęć", "Technika", "Opis", "Punkty"]}
            rows={content.pointRows.map((row) => [
              row.classesType,
              row.technique,
              row.description,
              row.points,
            ])}
          />
          <p className="syllabus-sum">Suma: {total.toLocaleString("pl-PL", { minimumFractionDigits: 2 })}</p>
        </>
      ) : null}

      {content.rules.length > 0 ? (
        <ol className="syllabus-rules">
          {content.rules.map((rule, index) => (
            <li key={`${index}-${rule.slice(0, 24)}`}>{rule}</li>
          ))}
        </ol>
      ) : null}

      {gradingScale.length > 0 ? (
        <>
          <h4 className="syllabus-scale-title">
            Skala ocen z sugerowanymi odpowiednikami ECTS i NLU
          </h4>
          <SyllabusTable
            columns={["Punkty od", "Punkty do", "Ocena", "ECTS", "NLU"]}
            rows={gradingScale.map((band) => [
              band.pointsFrom,
              band.pointsTo,
              `${formatGradeValue(band.gradeValue)} ${band.shortLabel}`,
              band.ectsEquivalent || "—",
              band.nluEquivalent || "—",
            ])}
          />
        </>
      ) : null}
    </div>
  );
}

export function SyllabusSectionBody({
  section,
  syllabus,
}: {
  section: CourseSyllabusSection;
  syllabus: CourseSyllabus;
}) {
  const raw = asRecord(section.content);

  if (section.kind === SyllabusSectionKind.EctsBreakdown) {
    const content: SyllabusEctsContent = {
      moduleLabel: asString(raw.moduleLabel),
      notes: asString(raw.notes),
      rows: Array.isArray(raw.rows)
        ? raw.rows.map((row) => {
            const item = asRecord(row);
            return { activity: asString(item.activity), hours: asNumber(item.hours) };
          })
        : [],
    };
    return <EctsBody content={content} />;
  }

  if (section.kind === SyllabusSectionKind.LiteratureList) {
    const content = { items: asStringList(raw.items) } satisfies SyllabusLiteratureContent;
    return (
      <div className="syllabus-section-body">
        <ListBlock items={content.items} />
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.LearningOutcomes) {
    const content: SyllabusOutcomesContent = {
      items: Array.isArray(raw.items)
        ? raw.items.map((row) => {
            const item = asRecord(row);
            return { code: asString(item.code), description: asString(item.description) };
          })
        : [],
    };
    return (
      <SyllabusTable
        columns={["Kod", "Opis efektu"]}
        rows={content.items.map((item) => [item.code, item.description])}
      />
    );
  }

  if (section.kind === SyllabusSectionKind.ProgramContent) {
    const content: SyllabusProgramContent = {
      topics: asStringList(raw.topics),
      rows: Array.isArray(raw.rows)
        ? raw.rows.map((row) => {
            const item = asRecord(row);
            return {
              code: asString(item.code),
              description: asString(item.description),
              contents: asStringList(item.contents),
            };
          })
        : [],
    };
    return (
      <div className="syllabus-section-body">
        {content.rows.length > 0 ? (
          <SyllabusTable
            columns={["Kod", "Opis efektu uczenia się", "Jakie treści odnoszą się do tego efektu"]}
            rows={content.rows.map((row) => [row.code, row.description, <ListBlock items={row.contents} key={row.code} />])}
          />
        ) : null}
        {content.topics.length > 0 ? (
          <>
            <h4 className="syllabus-scale-title">Tematy realizowane na zajęciach</h4>
            <ListBlock items={content.topics} />
          </>
        ) : null}
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingMethods) {
    const content: SyllabusTeachingMethodsContent = {
      rows: Array.isArray(raw.rows)
        ? raw.rows.map((row) => {
            const item = asRecord(row);
            return {
              code: asString(item.code),
              description: asString(item.description),
              methods: asStringList(item.methods),
            };
          })
        : [],
      definitions: Array.isArray(raw.definitions)
        ? raw.definitions.map((row) => {
            const item = asRecord(row);
            return { name: asString(item.name), html: asString(item.html) };
          })
        : [],
    };
    return (
      <div className="syllabus-section-body">
        {content.rows.length > 0 ? (
          <SyllabusTable
            columns={["Kod", "Opis efektu", "Jakie metody stosujesz, aby osiągnąć efekt?"]}
            wideLastColumn
            rows={content.rows.map((row) => [
              row.code,
              row.description,
              <ListBlock items={row.methods} key={row.code} />,
            ])}
          />
        ) : null}
        {content.definitions.map((definition) => (
          <article className="syllabus-definition" key={definition.name}>
            <h4>{definition.name}</h4>
            <RichHtml html={definition.html} />
          </article>
        ))}
      </div>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingTools) {
    const content: SyllabusTeachingToolsContent = {
      items: Array.isArray(raw.items)
        ? raw.items.map((row) => {
            const item = asRecord(row);
            return {
              name: asString(item.name),
              category: asString(item.category),
              description: asString(item.description),
            };
          })
        : [],
    };
    return (
      <SyllabusTable
        columns={["Nazwa", "Kategoria", "Opis"]}
        rows={content.items.map((item) => [item.name, item.category, item.description])}
      />
    );
  }

  if (section.kind === SyllabusSectionKind.Assessment) {
    const content: SyllabusAssessmentContent = {
      creditForm: asString(raw.creditForm),
      outcomeAssessments: Array.isArray(raw.outcomeAssessments)
        ? raw.outcomeAssessments.map((row) => {
            const item = asRecord(row);
            return {
              code: asString(item.code),
              description: asString(item.description),
              methods: asStringList(item.methods),
            };
          })
        : [],
      pointRows: Array.isArray(raw.pointRows)
        ? raw.pointRows.map((row) => {
            const item = asRecord(row);
            return {
              classesType: asString(item.classesType),
              technique: asString(item.technique),
              description: asString(item.description),
              points: asNumber(item.points),
            };
          })
        : [],
      rules: asStringList(raw.rules),
    };
    return (
      <AssessmentBody content={content} creditForm={syllabus.creditForm} gradingScale={syllabus.gradingScale} />
    );
  }

  const rich = { html: asString(raw.html) } satisfies SyllabusRichTextContent;
  return (
    <div className="syllabus-section-body">
      <RichHtml html={rich.html} />
    </div>
  );
}
