import React from 'react';

interface RupiahInputProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  allowNegative?: boolean;
}

export const RupiahInput: React.FC<RupiahInputProps> = ({
  value,
  onChange,
  className = '',
  placeholder = '0',
  disabled = false,
  allowNegative = false,
}) => {
  const num = Number(value) || 0;
  const formatted =
    num === 0
      ? ''
      : (num < 0 ? '-' : '') + Math.abs(Math.round(num)).toLocaleString('id-ID');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const isNeg = allowNegative && raw.trim().startsWith('-');
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      onChange(0);
      return;
    }
    const parsed = parseInt(digits, 10) || 0;
    onChange(isNeg ? -parsed : parsed);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={formatted}
      placeholder={placeholder}
      disabled={disabled}
      onChange={handleChange}
      className={`num-strict ${className}`.trim()}
    />
  );
};
