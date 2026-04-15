interface TopBarProps {
  title?: string;
  description?: string;
}

export default function TopBar({ title, description }: TopBarProps) {
  if (!title && !description) {
    return null;
  }

  return (
    <header className="topbar">
      <div>
        {title ? <h1>{title}</h1> : null}
        {description ? <p className="topbar-description">{description}</p> : null}
      </div>
    </header>
  );
}
