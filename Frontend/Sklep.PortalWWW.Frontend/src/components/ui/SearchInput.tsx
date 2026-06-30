interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchInput({ value, onChange, placeholder = "Szukaj..." }: SearchInputProps) {
  return (
    <div className="search-input-wrapper">
      <i className="bi bi-search search-input-icon" aria-hidden="true" />
      <input
        type="search"
        className="search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Wyszukaj kurs"
      />
    </div>
  );
}
