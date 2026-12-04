import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import { AdminFeedbackContext } from "@/components/common/AdminFeedbackContext";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Panel from "@/components/common/Panel";
import ScheduleDateRangeModal from "@/features/schedule/components/ScheduleDateRangeModal";
import ScheduleConflictPanel from "@/features/schedule/components/ScheduleConflictPanel";
import ScheduleCourseFilters from "@/features/schedule/components/ScheduleCourseFilters";
import ScheduleCourseTable from "@/features/schedule/components/ScheduleCourseTable";
import ScheduleFilterModalSelect from "@/features/schedule/components/ScheduleFilterModalSelect";
import SchedulePagedFilterModal from "@/features/schedule/components/SchedulePagedFilterModal";
import ScheduleStudentFilterModal from "@/features/schedule/components/ScheduleStudentFilterModal";
import ScheduleGridView from "@/features/schedule/components/ScheduleGridView";
import ScheduleListView from "@/features/schedule/components/ScheduleListView";
import ScheduleMeetingModal from "@/features/schedule/components/ScheduleMeetingModal";
import ScheduleMeetingTable from "@/features/schedule/components/ScheduleMeetingTable";
import ScheduleStatusLegend from "@/features/schedule/components/ScheduleStatusLegend";
import ScheduleTimeGridAddMeetingsWizard from "@/features/schedule/components/ScheduleTimeGridAddMeetingsWizard";
import { useSchedulePage } from "@/features/schedule/hooks/useSchedulePage";
import ScheduleTimeGridView from "@/features/time-grids/components/ScheduleTimeGridView";
import {
  isCoursesScheduleMode,
  isMainScheduleMode,
  type ScheduleDraftRow,
  type ScheduleMode,
} from "@/features/schedule/types/schedule";
import { formatScheduleRangeLabel } from "@/features/schedule/utils/scheduleDateRange";
import { STATUS_CANCELLED } from "@/features/schedule/utils/scheduleSaveMapper";

export default function SchedulePage() {
  const p = useSchedulePage();
  const [modalRowKey, setModalRowKey] = useState<string | null>(null);
  const [pendingModalRow, setPendingModalRow] = useState<ScheduleDraftRow | null>(null);
  const [isDateRangeModalOpen, setIsDateRangeModalOpen] = useState(false);
  const [isTimeGridWizardOpen, setIsTimeGridWizardOpen] = useState(false);

  const modalRow = useMemo(
    () => pendingModalRow ?? p.draftRows.find((r) => r.key === modalRowKey) ?? null,
    [modalRowKey, p.draftRows, pendingModalRow]
  );

  const viewRangeLabel = useMemo(
    () => formatScheduleRangeLabel(p.viewRangeFrom, p.viewRangeTo),
    [p.viewRangeFrom, p.viewRangeTo]
  );

  const selectedSemester = useMemo(
    () => p.semesters.find((semester) => String(semester.id) === p.semesterId) ?? null,
    [p.semesterId, p.semesters]
  );

  const selectedCourse = p.selectedCourse;

  const handleModeChange = (nextMode: ScheduleMode) => {
    p.setMode(nextMode);
  };

  const handleSemesterChange = (value: string) => {
    p.setSemesterId(value);
  };

  const handleRescheduleRow = async (key: string) => {
    const successorKey = await p.rescheduleRowWithSuccessor(key);
    if (successorKey) {
      setModalRowKey(successorKey);
    }
  };

  const handleGridEditRow = (key: string) => {
    if (!p.editMode) {
      p.startEdit();
    }

    setModalRowKey(key);
  };

  /** Nowe spotkanie: najpierw modal (createNewRowDraft), kafelek dopiero po Zapisz w modalu (commitNewRow). */
  const handleAddMeeting = async () => {
    const row = await p.createNewRowDraft();
    if (row) {
      setPendingModalRow(row);
      setModalRowKey(row.key);
    }
  };

  const handleModalCancel = () => {
    setPendingModalRow(null);
    setModalRowKey(null);
  };

  const handleModalSave = () => {
    if (pendingModalRow) {
      p.commitNewRow(pendingModalRow);
      setPendingModalRow(null);
    }

    setModalRowKey(null);
  };

  const handleModalDelete = (key: string) => {
    if (pendingModalRow?.key === key) {
      setPendingModalRow(null);
      setModalRowKey(null);
      return;
    }

    p.removeRow(key);
    setModalRowKey(null);
  };

  const handleModalReschedule = async (key: string) => {
    if (pendingModalRow?.key === key) {
      return;
    }

    await handleRescheduleRow(key);
  };

  const handleModalPatch = (key: string, patch: Partial<ScheduleDraftRow>) => {
    if (pendingModalRow?.key === key) {
      setPendingModalRow((row) => (row ? { ...row, ...patch } : row));
      return;
    }

    p.updateRow(key, patch);
  };

  const handleModalCourse = (
    rowKey: string,
    courseId: number,
    courseCode: string,
    courseTitle: string
  ) => {
    if (pendingModalRow?.key === rowKey) {
      setPendingModalRow((row) =>
        row
          ? {
              ...row,
              courseId,
              courseCode,
              courseTitle,
              courseDeliveryId: 0,
              courseDeliveryFormName: "",
            }
          : row
      );
      return;
    }

    p.applyCourseSelectionToRow(rowKey, courseId, courseCode, courseTitle);
  };

  const handleModalDelivery = async (
    rowKey: string,
    courseDeliveryId: number,
    courseDeliveryFormName: string,
    fallbackLecturerId?: number
  ) => {
    if (pendingModalRow?.key === rowKey) {
      const next = await p.suggestDeliveryForDraftRow(
        pendingModalRow,
        courseDeliveryId,
        courseDeliveryFormName,
        fallbackLecturerId
      );
      setPendingModalRow(next);
      return;
    }

    await p.applyDeliveryToRow(
      rowKey,
      courseDeliveryId,
      courseDeliveryFormName,
      fallbackLecturerId
    );
  };

  return (
    <AdminFeedbackContext.Provider
      value={{ errorMessage: p.errorMessage, successMessage: p.successMessage }}
    >
      <div className="admin-page">
        <FormStatusMessage />

        <div className="admin-content">
          <Panel title="Harmonogram">
            <div className="schedule-page-controls">
              <div className="field schedule-semester-field">
                <label htmlFor="scheduleSemester">Semestr</label>
                <select
                  id="scheduleSemester"
                  onChange={(e) => handleSemesterChange(e.target.value)}
                  value={p.semesterId}
                >
                  <option value="">-- wybierz semestr --</option>
                  {p.semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="schedule-mode-tabs" role="tablist" aria-label="Tryb harmonogramu">
                <button className={p.mode === "grid" ? "is-active" : ""} disabled={!p.hasSemester || p.isLoading} onClick={() => handleModeChange("grid")} type="button">
                  Siatka
                </button>
                <button className={p.mode === "list" ? "is-active" : ""} disabled={!p.hasSemester || p.isLoading} onClick={() => handleModeChange("list")} type="button">
                  Lista
                </button>
                <button className={p.mode === "courses" ? "is-active" : ""} disabled={!p.hasSemester || p.isLoading} onClick={() => handleModeChange("courses")} type="button">
                  Kursy
                </button>
                <button className={p.mode === "time-grids" ? "is-active" : ""} disabled={!p.hasSemester || p.isLoading} onClick={() => handleModeChange("time-grids")} type="button">
                  Siatki czasowe
                </button>
              </div>
            </div>
          </Panel>

          {!p.hasSemester ? (
            <div className="empty-box">Wybierz semestr, aby pracowac z harmonogramem.</div>
          ) : null}
          {isMainScheduleMode(p.mode) && p.hasSemester ? (
            <div className="schedule-main">
              <div className="schedule-toolbar">
                <span className="schedule-toolbar-title">
                  Semestr:{" "}
                  <strong>{p.semesters.find((s) => String(s.id) === p.semesterId)?.name ?? p.semesterId}</strong>
                </span>
              </div>

              <Panel title="Filtry">
                <div className="filters-stack schedule-filters">
                  <SchedulePagedFilterModal
                    fetchPage={p.fetchScheduleCourseGroups}
                    id="fCourseGroup"
                    label="Grupa kursu"
                    modalTitle="Wybierz grupy kursu"
                    onChange={p.setFilterCourseGroups}
                    placeholder="(wszystkie)"
                    searchPlaceholder="Kod kursu lub nazwa grupy (min. 3 znaki)..."
                    selectedItems={p.selectedCourseGroups}
                    selectedValues={p.filterCourseGroupIds}
                  />
                  <SchedulePagedFilterModal
                    fetchPage={p.fetchScheduleStudentGroups}
                    id="fStudentGroup"
                    label="Grupa studentów"
                    modalTitle="Wybierz grupy studentów"
                    onChange={p.setFilterStudentGroups}
                    placeholder="(wszystkie)"
                    searchPlaceholder="Kod lub nazwa grupy (min. 3 znaki)..."
                    selectedItems={p.selectedStudentGroups}
                    selectedValues={p.filterStudentGroupIds}
                  />
                  <ScheduleStudentFilterModal
                    id="fStudent"
                    label="Student"
                    modalTitle="Wybierz studentów"
                    onChange={p.setFilterStudents}
                    placeholder="(wszyscy)"
                    selectedStudents={p.selectedStudents}
                    selectedValues={p.filterStudentProfileIds}
                  />
                  <SchedulePagedFilterModal
                    fetchPage={p.fetchScheduleLecturers}
                    id="fLecturer"
                    label="Prowadzacy"
                    modalTitle="Wybierz prowadzacych"
                    onChange={p.setFilterLecturers}
                    placeholder="(wszyscy)"
                    searchPlaceholder="Imie lub nazwisko (min. 3 znaki)..."
                    selectedItems={p.selectedLecturers}
                    selectedValues={p.filterLecturerIds}
                  />
                  <ScheduleFilterModalSelect
                    id="fRoom"
                    label="Sala"
                    modalTitle="Wybierz sale"
                    onChange={p.setFilterRoomIds}
                    options={p.rooms.map((r) => ({
                      value: String(r.id),
                      label: r.name,
                    }))}
                    searchPlaceholder="Nazwa sali..."
                    placeholder="(wszystkie)"
                    selectedValues={p.filterRoomIds}
                  />
                  <ScheduleFilterModalSelect
                    id="fTimeGrid"
                    label="Siatka czasowa"
                    modalTitle="Wybierz siatki czasowe"
                    onChange={p.setFilterTimeGridIds}
                    options={p.timeGrids.map((grid) => ({
                      value: String(grid.id),
                      label: grid.name,
                    }))}
                    searchPlaceholder="Nazwa siatki..."
                    placeholder="(wszystkie)"
                    selectedValues={p.filterTimeGridIds}
                  />
                  <div className="field">
                    <label htmlFor="fStatus">Status</label>
                    <select
                      id="fStatus"
                      onChange={(e) =>
                        p.setFilterStatuses(e.target.value ? [e.target.value] : [])
                      }
                      value={p.filterStatuses[0] ?? ""}
                    >
                      <option value="">(wszystkie)</option>
                      <option value="0">Zaplanowane</option>
                      <option value="2">Zakonczone</option>
                      <option value="1">Odwolane</option>
                      <option value="3">Przelozone</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="fDm">Tryb realizacji (widok)</label>
                    <select
                      id="fDm"
                      onChange={(e) => p.setFilterDeliveryModeId(e.target.value)}
                      value={p.filterDeliveryModeId}
                    >
                      <option value="">(wszystkie)</option>
                      {p.deliveryModes.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </Panel>

              <Panel title="Spotkania">
                <ScheduleStatusLegend />
                <div className="schedule-meetings-toolbar">
                  <div className="schedule-meetings-toolbar__actions">
                    {!p.editMode ? (
                      <>
                        <Button disabled={p.isLoading || p.isExporting} onClick={() => p.startEdit()} type="button" variant="primary">
                          Wejdź w tryb edycji
                        </Button>
                        <Button disabled={p.isLoading || p.isExporting} onClick={() => void p.exportSchedulePdf()} type="button" variant="secondary">
                          Pobierz PDF
                        </Button>
                        <Button disabled={p.isLoading || p.isExporting} onClick={() => void p.exportScheduleICal()} type="button" variant="secondary">
                          Pobierz iCal
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          disabled={p.isLoading}
                          onClick={() => setIsTimeGridWizardOpen(true)}
                          type="button"
                          variant="success"
                        >
                          Dodaj spotkanie
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => void p.handlePreview()} type="button" variant="secondary">
                          Sprawdź konflikty
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => void p.handleSave()} type="button" variant="primary">
                          Zapisz
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => p.cancelEdit()} type="button" variant="danger">
                          Anuluj edycję
                        </Button>
                      </>
                    )}
                  </div>
                  <div className="schedule-meetings-toolbar__show">
                    <Button
                      className="schedule-show-button"
                      disabled={p.isLoading || !p.hasScheduleAudienceFilter}
                      onClick={() => void p.showSchedule()}
                      type="button"
                      variant="primary"
                    >
                      Pokaż harmonogram
                    </Button>
                  </div>
                  <div className="schedule-meetings-toolbar__range">
                    {p.gridRangeMode === "TimeGridSemester" ? (
                      <div className="schedule-week-nav schedule-week-nav--semester-grid schedule-week-nav--toolbar">
                        <span className="schedule-week-label">
                          Zakres siatki: semestr{" "}
                          <strong>{p.semesterGridSummary?.semesterName ?? ""}</strong>
                          {p.semesterGridSummary?.timeGridName ? (
                            <>
                              {" "}
                              — <strong>{p.semesterGridSummary.timeGridName}</strong>
                            </>
                          ) : null}
                        </span>
                        <span className="schedule-week-label">
                          Kolumny: <strong>{p.semesterGridSummary?.columnCount ?? 0}</strong> dni
                        </span>
                        {p.semesterGridSummary?.message ? (
                          <span className="schedule-semester-grid-message">{p.semesterGridSummary.message}</span>
                        ) : null}
                      </div>
                    ) : (
                      <div className="schedule-week-nav schedule-week-nav--toolbar">
                        <Button
                          disabled={p.isLoading || !selectedSemester}
                          onClick={() => p.goFullSemester()}
                          type="button"
                          variant="secondary"
                        >
                          Cały semestr
                        </Button>
                        <Button
                          className="schedule-range-trigger"
                          disabled={p.isLoading}
                          onClick={() => setIsDateRangeModalOpen(true)}
                          type="button"
                          variant="secondary"
                        >
                          <i aria-hidden className="bi bi-calendar3" />
                          <span>{viewRangeLabel}</span>
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => p.goPrevRange()} type="button" variant="secondary">
                          Poprzedni zakres
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => p.goCurrentWeek()} type="button" variant="secondary">
                          Biezacy tydzien
                        </Button>
                        <Button disabled={p.isLoading} onClick={() => p.goNextRange()} type="button" variant="secondary">
                          Nastepny zakres
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                {!p.isScheduleQueryEnabled ? (
                  <div className="empty-box">
                    Wybierz co najmniej jeden filtr, a potem kliknij Pokaż harmonogram.
                  </div>
                ) : p.mode === "list" ? (
                  <ScheduleListView
                    editMode={p.editMode}
                    isLoading={p.isLoading}
                    onDeleteRow={(key) => p.removeRow(key)}
                    onEditRow={(key) => setModalRowKey(key)}
                    onRescheduleRow={(key) => void handleRescheduleRow(key)}
                    rows={p.mainRowsForDisplay}
                  />
                ) : (
                  <ScheduleGridView
                    axis={p.scheduleGridAxis}
                    columns={p.scheduleGridColumns}
                    editMode={p.editMode}
                    isLoading={p.isLoading}
                    onEditRow={handleGridEditRow}
                    onMoveRow={p.moveRow}
                    rows={p.mainRowsForDisplay}
                  />
                )}
              </Panel>

              <ScheduleConflictPanel rows={p.mainRowsForDisplay} validation={p.validation} />
            </div>
          ) : null}

          {isCoursesScheduleMode(p.mode) && p.hasSemester ? (
            <div className="schedule-course">
              <div className="schedule-toolbar">
                <span className="schedule-toolbar-title">
                  Semestr:{" "}
                  <strong>{p.semesters.find((s) => String(s.id) === p.semesterId)?.name ?? p.semesterId}</strong>
                </span>
              </div>

              <div className="workspace-layout">
                <div className="workspace-main-column">
                  <Panel title="Filtry">
                    <ScheduleCourseFilters
                      deliveryModes={p.deliveryModes}
                      isRefreshDisabled={p.isCourseListLoading}
                      onDeliveryModeChange={p.setFilterDeliveryModeId}
                      onRefresh={() => void p.loadCourseList()}
                      onSearchTextChange={p.setCourseSearchText}
                      onShowOnlyUnscheduledChange={p.setShowOnlyUnscheduledCourses}
                      searchText={p.courseSearchText}
                      selectedDeliveryModeId={p.filterDeliveryModeId}
                      showOnlyUnscheduled={p.showOnlyUnscheduledCourses}
                    />
                  </Panel>

                  <Panel title="Kursy w semestrze">
                    <ScheduleCourseTable
                      courses={p.courseList}
                      isLoading={p.isCourseListLoading}
                      onPageChange={p.setCourseListPage}
                      onSelectCourse={(course) => {
                        if (p.isLoading || p.selectedCourseId === course.id) {
                          return;
                        }
                        void p.selectCourseForDetail(course);
                      }}
                      onSortChange={p.handleCourseListSortChange}
                      page={p.courseListPage}
                      selectedCourseId={p.selectedCourseId}
                      sortDirection={p.courseListSortDirection}
                      sortKey={p.courseListSortKey}
                      totalCount={p.courseListTotalCount}
                    />
                  </Panel>
                </div>

                <div className="workspace-side-column">
                  {!p.selectedCourseId ? (
                    <Panel title="Spotkania kursu">
                      <div className="empty-box">
                        Wybierz kurs z listy po lewej, aby zobaczyc i edytowac jego spotkania.
                      </div>
                    </Panel>
                  ) : (
                    <>
                      <Panel
                        title={`Spotkania: ${p.selectedCourse?.code ?? ""}`}
                      >
                        <div className="schedule-course-actions-toolbar">
                          <div className="schedule-actions">
                            {!p.editMode ? (
                              <Button
                                disabled={p.isLoading}
                                onClick={() => p.startEdit()}
                                type="button"
                                variant="primary"
                              >
                                Wejdz w tryb edycji
                              </Button>
                            ) : (
                              <>
                                <Button
                                  disabled={p.isLoading || !p.selectedCourseId}
                                  onClick={() => setIsTimeGridWizardOpen(true)}
                                  type="button"
                                  variant="success"
                                >
                                  Dodaj spotkanie
                                </Button>
                                <Button
                                  disabled={p.isLoading}
                                  onClick={() => void handleAddMeeting()}
                                  type="button"
                                  variant="secondary"
                                >
                                  Dodaj spotkanie generator
                                </Button>
                                <Button
                                  disabled={p.isLoading}
                                  onClick={() => void p.generateCoursePreview()}
                                  type="button"
                                  variant="secondary"
                                >
                                  Generuj spotkania
                                </Button>
                                <Button
                                  disabled={p.isLoading}
                                  onClick={() => void p.handlePreview()}
                                  type="button"
                                  variant="secondary"
                                >
                                  Sprawdz konflikty
                                </Button>
                                <Button
                                  disabled={p.isLoading}
                                  onClick={() => void p.handleSave()}
                                  type="button"
                                  variant="primary"
                                >
                                  Zapisz
                                </Button>
                                <Button
                                  disabled={p.isLoading}
                                  onClick={() => p.cancelEdit()}
                                  type="button"
                                  variant="danger"
                                >
                                  Anuluj edycje
                                </Button>
                              </>
                            )}
                          </div>
                          {p.missingDeliveryHours.length > 0 ? (
                            <div
                              className={[
                                "schedule-missing-hours-total",
                                p.totalMissingDeliveryHours > 0
                                  ? "schedule-missing-hours-total--alert"
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" ")}
                            >
                              <span>Brakujace godz. dydaktyczne ogolem:</span>
                              <strong>{p.totalMissingDeliveryHours}</strong>
                            </div>
                          ) : null}
                        </div>
                        <div className="schedule-course-meeting-filter">
                          <div className="field">
                            <label htmlFor="courseMeetingFormFilter">Forma</label>
                            <select
                              id="courseMeetingFormFilter"
                              onChange={(e) => p.setCourseMeetingFormFilter(e.target.value)}
                              value={p.courseMeetingFormFilter}
                            >
                              <option value="">(wszystkie)</option>
                              {p.courseDeliveryOptions.map((delivery) => (
                                <option key={delivery.id} value={delivery.id}>
                                  {delivery.courseDeliveryFormName}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        {p.missingDeliveryHours.length > 0 ? (
                          <div className="schedule-missing-hours">
                            {p.missingDeliveryHours.map((item) => (
                              <div
                                className={[
                                  "schedule-missing-hours-item",
                                  item.missingHours > 0 ? "schedule-missing-hours-item--alert" : "",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                                key={item.id}
                              >
                                <span>Liczba brakujacych godz. dydaktycznych {item.name}:</span>
                                <strong>{item.missingHours}</strong>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        <ScheduleMeetingTable
                          editMode={p.editMode}
                          isLoading={p.isLoading}
                          onCancelRow={(key) => p.updateRow(key, { status: STATUS_CANCELLED })}
                          onDeleteRow={(key) => p.removeRow(key)}
                          onEditRow={(key) => setModalRowKey(key)}
                          onRescheduleRow={(key) => void handleRescheduleRow(key)}
                          rows={p.filteredCourseMeetingRows}
                        />
                      </Panel>
                      <ScheduleConflictPanel rows={p.courseRowsForDisplay} validation={p.courseValidation} />
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {p.mode === "time-grids" ? (
            <Panel title="Siatki czasowe">
              <ScheduleTimeGridView
                currentSemesterId={p.semesterId}
                onTimeGridsChanged={p.loadReferenceData}
              />
            </Panel>
          ) : null}
        </div>

        <ScheduleDateRangeModal
          isOpen={isDateRangeModalOpen}
          onApply={p.setViewRange}
          onClose={() => setIsDateRangeModalOpen(false)}
          rangeFrom={p.viewRangeFrom}
          rangeTo={p.viewRangeTo}
          semester={selectedSemester}
        />

        <ScheduleMeetingModal
          deliveryModes={p.deliveryModes}
          draftRows={p.draftRows}
          isOpen={modalRowKey !== null}
          mode={p.mode}
          onApplyCourse={handleModalCourse}
          onApplyDelivery={handleModalDelivery}
          onApplyPatch={handleModalPatch}
          onCancel={handleModalCancel}
          onClose={handleModalCancel}
          onDelete={handleModalDelete}
          onReschedule={(key) => void handleModalReschedule(key)}
          onSave={handleModalSave}
          rooms={p.rooms}
          row={modalRow}
          selectedCourseId={p.selectedCourseId}
          semesterId={p.semesterId}
          timeGrids={p.timeGrids}
        />

        {p.hasSemester ? (
          <ScheduleTimeGridAddMeetingsWizard
            axis={p.scheduleGridAxis}
            course={isCoursesScheduleMode(p.mode) ? selectedCourse : null}
            coursePickerMode={isCoursesScheduleMode(p.mode) ? "fixed" : "selectable"}
            createDraftKey={p.createWizardDraftKey}
            deliveryModes={p.deliveryModes}
            draftRows={p.draftRows}
            existingPlannedRows={
              isCoursesScheduleMode(p.mode) ? p.courseRowsForDisplay : p.draftRows
            }
            initialTimeGridId={
              p.filterTimeGridIds.length === 1 ? Number(p.filterTimeGridIds[0]) : 0
            }
            isOpen={isTimeGridWizardOpen}
            onClose={() => setIsTimeGridWizardOpen(false)}
            onConfirm={(rows) => p.commitNewRowsAndSave(rows)}
            rooms={p.rooms}
            semesterId={Number(p.semesterId)}
            lessonHourMinutes={p.scheduleSettings.lessonHourMinutes}
            standardBlockMinutes={p.scheduleSettings.standardBlockMinutes}
            standardBlocks={p.scheduleSettings.standardBlocks}
            timeGrids={p.timeGrids}
          />
        ) : null}
      </div>
    </AdminFeedbackContext.Provider>
  );
}
