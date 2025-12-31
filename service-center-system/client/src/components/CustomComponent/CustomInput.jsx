import { X } from "lucide-react";

const CustomInput = ({
  type = "text",
  placeholder = "",
  value,
  onChange,
  onKeyDown,
  name,
  id,
  required = false,
  className = "",
  autoFocus = false,
  label = "",
  onClear, // optional clear handler
}) => {
  return (
    <div>
      {label && (
        <label
          htmlFor={name}
          className="block mb-1 text-[12px] font-medium text-gray-400"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {/* Input */}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          name={name}
          id={name}
          required={required}
          autoFocus={autoFocus}
          className={`w-full pl-3 pr-9 py-2 border rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-blue-100 ${className}`}
        />

        {/* Clear Button */}
        {/* {value && (
          <button
            type="button"
            onClick={onClear || (() => onChange({ target: { value: "" } }))}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )} */}
      </div>
    </div>
  );
};

export default CustomInput;
