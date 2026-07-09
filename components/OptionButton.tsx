type OptionButtonProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
};

export default function OptionButton({
  label,
  selected,
  onClick,
}: OptionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border px-3 py-3 text-sm font-medium transition active:scale-95 ${
        selected
          ? "border-orange-500 bg-orange-500 text-white"
          : "border-gray-200 bg-white text-gray-700"
      }`}
    >
      {label}
    </button>
  );
}
