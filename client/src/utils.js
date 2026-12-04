// Turn an axios error into a message a farmer can read.
export function errorMessage(err) {
  if (!err.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }
  const message = err.response.data?.message;
  if (Array.isArray(message)) return message.join(". ");
  if (typeof message === "string") return message;
  return "Something went wrong. Please try again.";
}

// The API sends stored decimals as strings ("25.5"), so convert first.
export function formatKg(value) {
  const kg = Number(value).toLocaleString("en-KE", {
    maximumFractionDigits: 2,
  });
  return `${kg} kg`;
}

export function formatPrice(value) {
  const price = Number(value).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `KES ${price}/kg`;
}

export function formatDate(value) {
  return new Date(value).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Loss causes: the API value and the label people see.
export const LOSS_CAUSES = [
  { value: "PESTS", label: "Pests" },
  { value: "MOULD", label: "Mould" },
  { value: "POOR_DRYING", label: "Poor drying" },
  { value: "SPOILAGE", label: "Spoilage" },
  { value: "THEFT", label: "Theft" },
  { value: "TRANSPORT_DAMAGE", label: "Transport damage" },
  { value: "OTHER", label: "Other" },
];

export function causeLabel(value) {
  return LOSS_CAUSES.find((c) => c.value === value)?.label ?? value;
}
