import './ValidationBadge.css';

interface ValidationBadgeProps {
  isValid: boolean;
  label: string;
}

export default function ValidationBadge({ isValid, label }: ValidationBadgeProps) {
  return (
    <span className={`validation-badge ${isValid ? 'validation-badge--valid' : 'validation-badge--invalid'}`}>
      <span className="validation-badge__icon">{isValid ? '✅' : '❌'}</span>
      <span className="validation-badge__label">{label}</span>
    </span>
  );
}
