import {formatDateVN} from './utils/format.js';

/**
 * Ô chọn ngày hiển thị định dạng DD/MM/YYYY nhưng lưu/gửi giá trị YYYY-MM-DD.
 */
export default function DatePicker({id, value, onChange, prefix = '', className = '', ariaLabel}) {
  return (
    <label className={`date-picker ${className}`.trim()} htmlFor={id}>
      <span className="date-picker-text">
        {prefix}
        {formatDateVN(value)}
      </span>
      <input
        id={id}
        type="date"
        className="date-picker-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        required
      />
    </label>
  );
}
