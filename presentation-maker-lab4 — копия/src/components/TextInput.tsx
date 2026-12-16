
import { useState } from 'react';
import type { ChangeEvent, FocusEvent } from 'react';
import styles from './TextInput.module.css';

interface TextInputProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  placeholder?: string;
  'aria-label'?: string;
  disabled?: boolean;
}

function TextInput({
  value,
  onChange,
  className,
  placeholder,
  'aria-label': ariaLabel,
  disabled = false,
}: TextInputProps) {
  const [touched, setTouched] = useState(false);

  const isEmpty = value.trim().length === 0;
  const showError = touched && isEmpty;

  function handleBlur(_event: FocusEvent<HTMLInputElement>) {
    setTouched(true);
  }

  return (
    <div className={styles.container}>
      <input
        className={`${styles.input} ${className ?? ''} ${
          showError ? styles.inputError : ''
        }`}
        type="text"
        value={value}
        onChange={onChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        aria-label={ariaLabel}
        disabled={disabled}
      />

      {showError && (
        <span className={styles.error}>
          Поле не должно быть пустым
        </span>
      )}
    </div>
  );
}

export default TextInput;
