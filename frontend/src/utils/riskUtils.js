export const getRiskLevel = (score = 0) => {
  if (score > 75) return "High";
  if (score >= 40) return "Medium";
  return "Low";
};

export const getRiskStyles = (riskLevel) => {
  if (riskLevel === "High") return "bg-red-100 text-red-700 ring-red-200";
  if (riskLevel === "Medium") return "bg-amber-100 text-amber-700 ring-amber-200";
  return "bg-emerald-100 text-emerald-700 ring-emerald-200";
};

export const formatDisplayDate = (value) => {
  if (!value) return "N/A";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
