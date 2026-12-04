import { StyleSheet, View } from 'react-native';

import { htmlToParagraphs } from '@/courses/richText';
import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';
import {
  SyllabusCodeBadge,
  SyllabusField,
  SyllabusMethodBox,
  SyllabusParagraphs,
  SyllabusRecordCard,
  SyllabusStack,
  SyllabusSubsectionTitle,
} from '@/my-courses/components/syllabus/SyllabusPrimitives';
import { SyllabusGradeScaleTable } from '@/my-courses/components/syllabus/SyllabusGradeScaleTable';
import { SyllabusTable } from '@/my-courses/components/syllabus/SyllabusTable';
import {
  SyllabusSectionKind,
  formatPoints,
  parseAssessmentContent,
  parseEctsContent,
  parseLiteratureContent,
  parseOutcomesContent,
  parseProgramContent,
  parseRichHtml,
  parseTeachingMethodsContent,
  parseTeachingToolsContent,
  sumPointRows,
  type CourseSyllabus,
  type CourseSyllabusSection,
} from '@/my-courses/syllabusTypes';

function EmptySection() {
  return (
    <AppText tone="muted" size="small">
      Brak treści w tej sekcji.
    </AppText>
  );
}

function EctsBody({ content }: { content: ReturnType<typeof parseEctsContent> }) {
  const sum = content.rows.reduce((total, row) => total + (Number(row.hours) || 0), 0);
  if (content.rows.length === 0 && !content.moduleLabel && !content.notes) {
    return <EmptySection />;
  }

  return (
    <View style={styles.body}>
      {content.moduleLabel ? <AppText weight="semibold">{content.moduleLabel}</AppText> : null}
      {content.rows.length > 0 ? (
        <SyllabusTable
          columns={['Forma aktywności', 'Godziny']}
          columnFlex={[3, 1]}
          align={['left', 'right']}
          tabular={[false, true]}
          emphasizeLastRow
          headerNumberOfLines={1}
          rows={[
            ...content.rows.map((row) => [row.activity, row.hours]),
            ['Suma godzin', sum],
          ]}
        />
      ) : null}
      {content.notes ? (
        <View style={styles.notes}>
          <AppText size="small" weight="bold">
            Uwagi
          </AppText>
          <AppText tone="secondary">{content.notes}</AppText>
        </View>
      ) : null}
    </View>
  );
}

function AssessmentBody({
  content,
  creditForm,
  gradingScale,
}: {
  content: ReturnType<typeof parseAssessmentContent>;
  creditForm: string;
  gradingScale: CourseSyllabus['gradingScale'];
}) {
  const form = content.creditForm || creditForm;
  const total = sumPointRows(content.pointRows);
  const hasAnything =
    Boolean(form) ||
    content.outcomeAssessments.length > 0 ||
    content.pointRows.length > 0 ||
    content.rules.length > 0 ||
    gradingScale.length > 0;

  if (!hasAnything) {
    return <EmptySection />;
  }

  return (
    <View style={styles.body}>
      {form ? (
        <AppText>
          Forma zaliczenia przedmiotu <AppText weight="bold">{form}</AppText>
        </AppText>
      ) : null}

      {content.outcomeAssessments.map((item, index) => (
        <SyllabusRecordCard code={item.code} key={`${item.code}-${index}`}>
          <SyllabusField label="Opis efektu uczenia się">{item.description}</SyllabusField>
          {item.methods.length > 0 ? (
            <SyllabusField label="Jak sprawdzamy osiągnięcie efektu?">
              <SyllabusMethodBox items={item.methods} />
            </SyllabusField>
          ) : null}
        </SyllabusRecordCard>
      ))}

      {content.pointRows.length > 0 ? (
        <View style={styles.scoreTable}>
          <View style={styles.scoreHeader}>
            <AppText size="small" weight="bold" tone="onAccent" style={styles.scoreMainLabel}>
              Składnik
            </AppText>
            <AppText size="small" weight="bold" tone="onAccent" style={styles.scorePoints}>
              Punkty
            </AppText>
          </View>
          {content.pointRows.map((row, index) => (
            <View key={`${row.technique}-${index}`} style={styles.scoreRow}>
              <View style={styles.scoreMain}>
                <View style={styles.scoreMeta}>
                  {row.classesType ? <SyllabusCodeBadge code={row.classesType} /> : null}
                  {row.technique ? (
                    <AppText weight="semibold" style={styles.scoreTechnique}>
                      {row.technique}
                    </AppText>
                  ) : null}
                </View>
                {row.description ? (
                  <AppText size="small" tone="secondary">
                    {row.description}
                  </AppText>
                ) : null}
              </View>
              <AppText variant="mono" weight="semibold" style={styles.scorePoints}>
                {formatPoints(row.points)}
              </AppText>
            </View>
          ))}
          <View style={styles.scoreSum}>
            <AppText weight="bold" style={styles.scoreMainLabel}>
              Suma
            </AppText>
            <AppText variant="mono" weight="bold" style={styles.scorePoints}>
              {formatPoints(total)}
            </AppText>
          </View>
        </View>
      ) : null}

      {content.rules.length > 0 ? (
        <View style={styles.rules}>
          {content.rules.map((rule, index) => (
            <View key={`${index}-${rule.slice(0, 24)}`} style={styles.ruleRow}>
              <AppText weight="bold" size="small" style={styles.ruleIndex}>
                {index + 1}.
              </AppText>
              <AppText style={styles.ruleText}>{rule}</AppText>
            </View>
          ))}
        </View>
      ) : null}

      {gradingScale.length > 0 ? (
        <>
          <SyllabusSubsectionTitle>
            Skala ocen z sugerowanymi odpowiednikami ECTS i NLU
          </SyllabusSubsectionTitle>
          <SyllabusGradeScaleTable bands={gradingScale} />
        </>
      ) : null}
    </View>
  );
}

export function SyllabusSectionBody({
  section,
  syllabus,
}: {
  section: CourseSyllabusSection;
  syllabus: CourseSyllabus;
}) {
  if (section.kind === SyllabusSectionKind.EctsBreakdown) {
    return <EctsBody content={parseEctsContent(section.content)} />;
  }

  if (section.kind === SyllabusSectionKind.LiteratureList) {
    const content = parseLiteratureContent(section.content);
    if (content.items.length === 0) {
      return <EmptySection />;
    }
    return (
      <View style={styles.body}>
        <SyllabusStack items={content.items} />
      </View>
    );
  }

  if (section.kind === SyllabusSectionKind.LearningOutcomes) {
    const content = parseOutcomesContent(section.content);
    if (content.items.length === 0) {
      return <EmptySection />;
    }
    return (
      <View style={styles.body}>
        {content.items.map((item, index) => (
          <SyllabusRecordCard code={item.code} key={`${item.code}-${index}`}>
            <SyllabusField label="Opis efektu">{item.description}</SyllabusField>
          </SyllabusRecordCard>
        ))}
      </View>
    );
  }

  if (section.kind === SyllabusSectionKind.ProgramContent) {
    const content = parseProgramContent(section.content);
    if (content.rows.length === 0 && content.topics.length === 0) {
      return <EmptySection />;
    }
    return (
      <View style={styles.body}>
        {content.rows.map((row, index) => (
          <SyllabusRecordCard code={row.code} key={`${row.code}-${index}`}>
            <SyllabusField label="Opis efektu uczenia się">{row.description}</SyllabusField>
            {row.contents.length > 0 ? (
              <SyllabusField label="Jakie treści odnoszą się do tego efektu">
                <SyllabusStack items={row.contents} />
              </SyllabusField>
            ) : null}
          </SyllabusRecordCard>
        ))}
        {content.topics.length > 0 ? (
          <>
            <SyllabusSubsectionTitle>Tematy realizowane na zajęciach</SyllabusSubsectionTitle>
            <SyllabusStack items={content.topics} />
          </>
        ) : null}
      </View>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingMethods) {
    const content = parseTeachingMethodsContent(section.content);
    if (content.rows.length === 0 && content.definitions.length === 0) {
      return <EmptySection />;
    }
    return (
      <View style={styles.body}>
        {content.rows.map((row, index) => (
          <SyllabusRecordCard code={row.code} key={`${row.code}-${index}`}>
            <SyllabusField label="Opis efektu">{row.description}</SyllabusField>
            {row.methods.length > 0 ? (
              <SyllabusField label="Jakie metody stosujesz, aby osiągnąć efekt?">
                <SyllabusMethodBox items={row.methods} />
              </SyllabusField>
            ) : null}
          </SyllabusRecordCard>
        ))}
        {content.definitions.map((definition, index) => (
          <View key={`${definition.name}-${index}`} style={styles.definition}>
            {definition.name ? (
              <AppText size="small" weight="bold">
                {definition.name}
              </AppText>
            ) : null}
            <SyllabusParagraphs items={htmlToParagraphs(definition.html)} />
          </View>
        ))}
      </View>
    );
  }

  if (section.kind === SyllabusSectionKind.TeachingTools) {
    const content = parseTeachingToolsContent(section.content);
    if (content.items.length === 0) {
      return <EmptySection />;
    }
    return (
      <View style={styles.body}>
        {content.items.map((item, index) => (
          <SyllabusRecordCard key={`${item.name}-${index}`}>
            <AppText weight="semibold">{item.name || 'Narzędzie'}</AppText>
            {item.category ? (
              <SyllabusField label="Kategoria">{item.category}</SyllabusField>
            ) : null}
            {item.description ? (
              <SyllabusField label="Opis">{item.description}</SyllabusField>
            ) : null}
          </SyllabusRecordCard>
        ))}
      </View>
    );
  }

  if (section.kind === SyllabusSectionKind.Assessment) {
    return (
      <AssessmentBody
        content={parseAssessmentContent(section.content)}
        creditForm={syllabus.creditForm}
        gradingScale={syllabus.gradingScale}
      />
    );
  }

  const paragraphs = htmlToParagraphs(parseRichHtml(section.content));
  if (paragraphs.length === 0) {
    return <EmptySection />;
  }

  return (
    <View style={styles.body}>
      <SyllabusParagraphs items={paragraphs} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  notes: {
    gap: spacing.xs,
  },
  scoreTable: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  scoreHeader: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  scoreRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  scoreSum: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  scoreMain: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  scoreMainLabel: {
    flex: 1,
    minWidth: 0,
  },
  scoreMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scoreTechnique: {
    flexShrink: 1,
  },
  scorePoints: {
    minWidth: 72,
    textAlign: 'right',
  },
  rules: {
    gap: spacing.sm,
  },
  ruleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ruleIndex: {
    minWidth: 20,
  },
  ruleText: {
    flex: 1,
  },
  definition: {
    gap: spacing.sm,
  },
});
