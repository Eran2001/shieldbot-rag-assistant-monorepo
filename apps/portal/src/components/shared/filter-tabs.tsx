import { Tabs } from "@cloudflare/kumo";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  /** How many rows the choice would show. */
  count?: number;
}

interface FilterTabsProps<T extends string> {
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export const FilterTabs = <T extends string>({ label, options, value, onChange }: FilterTabsProps<T>) => (
  <div role="group" aria-label={label} className="max-w-full overflow-x-auto" data-lenis-prevent-horizontal>
    <Tabs
      tabs={options.map((option) => ({
        value: option.value,
        label: (
          <span className="inline-flex items-center gap-1.5">
            {option.label}
            {option.count !== undefined && <span className="t-small t-tabular">{option.count}</span>}
          </span>
        ),
      }))}
      value={value}
      onValueChange={(next) => {
        const picked = options.find((option) => option.value === next);
        if (picked) onChange(picked.value);
      }}
    />
  </div>
);
