import { ChevronDown } from 'lucide-react';

export interface FilterSelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  /** Подпись-префикс внутри контрола, например «Агент» или «Сортировка». */
  label: string;
  value: string;
  options: FilterSelectOption[];
  onChange: (value: string) => void;
  className?: string;
}

/** Компактный селект-«чип» для панелей фильтров каталога и обзора. */
export function FilterSelect({ label, value, options, onChange, className }: FilterSelectProps) {
  const active = options.length > 0 && value !== options[0].value;
  return (
    <label
      className={`filter-select${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`}
    >
      <span className="filter-select__label">{label}</span>
      <select
        className="filter-select__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={13} strokeWidth={2.2} className="filter-select__chevron" aria-hidden="true" />
    </label>
  );
}
