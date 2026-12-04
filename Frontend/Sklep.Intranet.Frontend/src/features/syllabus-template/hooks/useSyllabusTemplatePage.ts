import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { syllabusTemplateApi } from "@/features/syllabus-template/api/syllabusTemplateApi";
import type {
  GradingScaleBand,
  SyllabusDefaultRule,
  SyllabusSectionDefinition,
} from "@/features/syllabus-template/types/syllabusTemplate";

export type SyllabusTemplateTab = "sections" | "scale" | "rules";

function getApiMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
}

export function useSyllabusTemplatePage() {
  const [activeTab, setActiveTab] = useState<SyllabusTemplateTab>("sections");
  const [sections, setSections] = useState<SyllabusSectionDefinition[]>([]);
  const [bands, setBands] = useState<GradingScaleBand[]>([]);
  const [rules, setRules] = useState<SyllabusDefaultRule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [selectedBandId, setSelectedBandId] = useState<number | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionSortOrder, setSectionSortOrder] = useState("0");
  const [sectionEnabled, setSectionEnabled] = useState(true);

  const [bandFrom, setBandFrom] = useState("0");
  const [bandTo, setBandTo] = useState("50");
  const [bandGrade, setBandGrade] = useState("2.0");
  const [bandLabel, setBandLabel] = useState("");
  const [bandEcts, setBandEcts] = useState("");
  const [bandNlu, setBandNlu] = useState("");
  const [bandSortOrder, setBandSortOrder] = useState("0");

  const [ruleText, setRuleText] = useState("");
  const [ruleSortOrder, setRuleSortOrder] = useState("0");

  const selectedSection = useMemo(
    () => sections.find((item) => item.id === selectedSectionId) ?? null,
    [sections, selectedSectionId],
  );
  const selectedBand = useMemo(
    () => bands.find((item) => item.id === selectedBandId) ?? null,
    [bands, selectedBandId],
  );
  const selectedRule = useMemo(
    () => rules.find((item) => item.id === selectedRuleId) ?? null,
    [rules, selectedRuleId],
  );

  const load = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const [nextSections, nextBands, nextRules] = await Promise.all([
        syllabusTemplateApi.getSections(),
        syllabusTemplateApi.getGradingScale(),
        syllabusTemplateApi.getRules(),
      ]);
      setSections(nextSections);
      setBands(nextBands);
      setRules(nextRules);
    } catch (error) {
      setErrorMessage(getApiMessage(error, "Nie udało się pobrać szablonu sylabusa."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const fillSection = useCallback((item: SyllabusSectionDefinition | null) => {
    setIsCreating(false);
    setSelectedSectionId(item?.id ?? null);
    setSectionTitle(item?.title ?? "");
    setSectionSortOrder(String(item?.sortOrder ?? 0));
    setSectionEnabled(item?.isEnabled ?? true);
  }, []);

  const fillBand = useCallback((item: GradingScaleBand | null) => {
    setIsCreating(false);
    setSelectedBandId(item?.id ?? null);
    setBandFrom(String(item?.pointsFrom ?? 0));
    setBandTo(String(item?.pointsTo ?? 50));
    setBandGrade(String(item?.gradeValue ?? 2));
    setBandLabel(item?.shortLabel ?? "");
    setBandEcts(item?.ectsEquivalent ?? "");
    setBandNlu(item?.nluEquivalent ?? "");
    setBandSortOrder(String(item?.sortOrder ?? 0));
  }, []);

  const fillRule = useCallback((item: SyllabusDefaultRule | null) => {
    setIsCreating(false);
    setSelectedRuleId(item?.id ?? null);
    setRuleText(item?.text ?? "");
    setRuleSortOrder(String(item?.sortOrder ?? 0));
  }, []);

  const handleCreate = useCallback(() => {
    setIsCreating(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (activeTab === "sections") {
      setSelectedSectionId(null);
      setSectionTitle("");
      setSectionSortOrder(String((sections.at(-1)?.sortOrder ?? 0) + 10));
      setSectionEnabled(true);
    }

    if (activeTab === "scale") {
      setSelectedBandId(null);
      setBandFrom("0");
      setBandTo("50");
      setBandGrade("2.0");
      setBandLabel("");
      setBandEcts("");
      setBandNlu("");
      setBandSortOrder(String((bands.at(-1)?.sortOrder ?? 0) + 10));
    }

    if (activeTab === "rules") {
      setSelectedRuleId(null);
      setRuleText("");
      setRuleSortOrder(String((rules.at(-1)?.sortOrder ?? 0) + 10));
    }
  }, [activeTab, bands, rules, sections]);

  const handleCancel = useCallback(() => {
    setIsCreating(false);
    if (activeTab === "sections") {
      fillSection(selectedSection);
    }
    if (activeTab === "scale") {
      fillBand(selectedBand);
    }
    if (activeTab === "rules") {
      fillRule(selectedRule);
    }
  }, [activeTab, fillBand, fillRule, fillSection, selectedBand, selectedRule, selectedSection]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (activeTab === "sections") {
        const title = sectionTitle.trim();
        if (!title) {
          setErrorMessage("Podaj tytuł sekcji.");
          return;
        }

        const payload = {
          title,
          sortOrder: Number(sectionSortOrder) || 0,
          isEnabled: sectionEnabled,
        };
        const saved = isCreating
          ? await syllabusTemplateApi.createSection(payload)
          : await syllabusTemplateApi.updateSection({ ...payload, id: selectedSectionId! });
        setSections((current) =>
          isCreating
            ? [...current, saved].sort((left, right) => left.sortOrder - right.sortOrder)
            : current.map((item) => (item.id === saved.id ? saved : item)),
        );
        fillSection(saved);
      }

      if (activeTab === "scale") {
        const label = bandLabel.trim();
        if (!label) {
          setErrorMessage("Podaj etykietę oceny.");
          return;
        }

        const payload = {
          pointsFrom: Number(bandFrom.replace(",", ".")),
          pointsTo: Number(bandTo.replace(",", ".")),
          gradeValue: Number(bandGrade.replace(",", ".")),
          shortLabel: label,
          ectsEquivalent: bandEcts.trim(),
          nluEquivalent: bandNlu.trim(),
          sortOrder: Number(bandSortOrder) || 0,
        };
        const saved = isCreating
          ? await syllabusTemplateApi.createGradingScaleBand(payload)
          : await syllabusTemplateApi.updateGradingScaleBand({ ...payload, id: selectedBandId! });
        setBands((current) =>
          isCreating
            ? [...current, saved].sort((left, right) => left.sortOrder - right.sortOrder)
            : current.map((item) => (item.id === saved.id ? saved : item)),
        );
        fillBand(saved);
      }

      if (activeTab === "rules") {
        const text = ruleText.trim();
        if (!text) {
          setErrorMessage("Podaj treść reguły.");
          return;
        }

        const payload = {
          text,
          sortOrder: Number(ruleSortOrder) || 0,
        };
        const saved = isCreating
          ? await syllabusTemplateApi.createRule(payload)
          : await syllabusTemplateApi.updateRule({ ...payload, id: selectedRuleId! });
        setRules((current) =>
          isCreating
            ? [...current, saved].sort((left, right) => left.sortOrder - right.sortOrder)
            : current.map((item) => (item.id === saved.id ? saved : item)),
        );
        fillRule(saved);
      }

      setSuccessMessage("Zapisano pomyślnie.");
    } catch (error) {
      setErrorMessage(getApiMessage(error, "Nie udało się zapisać zmian."));
    } finally {
      setIsSaving(false);
    }
  }, [
    activeTab,
    bandEcts,
    bandFrom,
    bandGrade,
    bandLabel,
    bandNlu,
    bandSortOrder,
    bandTo,
    fillBand,
    fillRule,
    fillSection,
    isCreating,
    ruleSortOrder,
    ruleText,
    sectionEnabled,
    sectionSortOrder,
    sectionTitle,
    selectedBandId,
    selectedRuleId,
    selectedSectionId,
  ]);

  const handleDelete = useCallback(async () => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (activeTab === "sections" && selectedSectionId) {
        await syllabusTemplateApi.deleteSection(selectedSectionId);
        setSections((current) => current.filter((item) => item.id !== selectedSectionId));
        fillSection(null);
      }

      if (activeTab === "scale" && selectedBandId) {
        await syllabusTemplateApi.deleteGradingScaleBand(selectedBandId);
        setBands((current) => current.filter((item) => item.id !== selectedBandId));
        fillBand(null);
      }

      if (activeTab === "rules" && selectedRuleId) {
        await syllabusTemplateApi.deleteRule(selectedRuleId);
        setRules((current) => current.filter((item) => item.id !== selectedRuleId));
        fillRule(null);
      }

      setSuccessMessage("Usunięto pomyślnie.");
    } catch (error) {
      setErrorMessage(getApiMessage(error, "Nie udało się usunąć pozycji."));
    } finally {
      setIsSaving(false);
    }
  }, [activeTab, fillBand, fillRule, fillSection, selectedBandId, selectedRuleId, selectedSectionId]);

  return {
    activeTab,
    bands,
    bandEcts,
    bandFrom,
    bandGrade,
    bandLabel,
    bandNlu,
    bandSortOrder,
    bandTo,
    errorMessage,
    fillBand,
    fillRule,
    fillSection,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    isCreating,
    isLoading,
    isSaving,
    load,
    rules,
    ruleSortOrder,
    ruleText,
    sections,
    sectionEnabled,
    sectionSortOrder,
    sectionTitle,
    selectedBandId,
    selectedRuleId,
    selectedSectionId,
    setActiveTab,
    setBandEcts,
    setBandFrom,
    setBandGrade,
    setBandLabel,
    setBandNlu,
    setBandSortOrder,
    setBandTo,
    setRuleSortOrder,
    setRuleText,
    setSectionEnabled,
    setSectionSortOrder,
    setSectionTitle,
    selectedSection,
    successMessage,
  };
}
