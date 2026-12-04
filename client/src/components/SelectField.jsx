export default function SelectField({ label, id, children, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-medium">
        {label}
      </label>
      <select
        id={id}
        className="mt-1 w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-3 text-lg focus:border-brand focus:outline-none"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
