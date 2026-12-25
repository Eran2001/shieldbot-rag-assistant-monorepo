import { Input } from "@cloudflare/kumo";

interface SearchBoxProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchBox = ({ label, placeholder, value, onChange }: SearchBoxProps) => (
  <div className="search-box flex-[1_1_16.25rem]">
    <Input
      type="search"
      className="w-full"
      aria-label={label}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);
