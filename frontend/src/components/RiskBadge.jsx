import { getRiskLevel, getRiskStyles } from "../utils/riskUtils";

export default function RiskBadge({ score }) {
  const level = getRiskLevel(score);
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getRiskStyles(level)}`}>
      {level} Risk
    </span>
  );
}
