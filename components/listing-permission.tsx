import { Check } from "lucide-react";
import styles from "./listing-permission.module.css";

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  required?: boolean;
};

export function ListingPermission({
  checked,
  onChange,
  disabled,
  required,
}: Props) {
  return (
    <label className={styles.permission}>
      <span className={styles.box}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          required={required}
          aria-required="true"
          onChange={(event) => onChange(event.target.checked)}
        />
        <Check aria-hidden="true" size={16} strokeWidth={3} />
      </span>
      <span>
        I manage this property and have permission to use its photos and text.
      </span>
    </label>
  );
}
