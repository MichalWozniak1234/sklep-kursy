interface TopBarProps {
  title: string;
  description: string;
}

export default function TopBar({ title, description }: TopBarProps) {
  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        <p className="topbar-description">{description}</p>
      </div>
    </header>
  );
}
