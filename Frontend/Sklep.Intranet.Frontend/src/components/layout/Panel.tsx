import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  children: ReactNode;
}

export default function Panel({ title, children }: PanelProps) {
  return (
    <section className="panel">
      <div className="panel-header">{title}</div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
