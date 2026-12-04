import { useEffect, useState } from "react";
import { SyllabusSectionBody } from "@/features/syllabus/components/SyllabusSectionBody";
import type { CourseSyllabus } from "@/features/syllabus/types/syllabus";

export function SyllabusAccordion({ syllabus }: { syllabus: CourseSyllabus }) {
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    setOpenKeys([]);
  }, [syllabus.courseId]);

  const toggle = (key: string) => {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  if (!syllabus.hasContent || syllabus.sections.length === 0) {
    return <p className="syllabus-modal__state">Sylabus nie został jeszcze uzupełniony.</p>;
  }

  return (
    <div className="syllabus-accordion">
      {syllabus.sections.map((section) => {
        const isOpenSection = openKeys.includes(section.key);
        return (
          <section className="syllabus-accordion__item" key={section.key}>
            <button
              aria-expanded={isOpenSection}
              className="syllabus-accordion__header"
              onClick={() => toggle(section.key)}
              type="button"
            >
              <span className="syllabus-accordion__icon" aria-hidden="true">
                i
              </span>
              <span>{section.title}</span>
            </button>
            {isOpenSection ? <SyllabusSectionBody section={section} syllabus={syllabus} /> : null}
          </section>
        );
      })}
    </div>
  );
}
