
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function Button({
  children,
  to,
  onClick,
  type = "button",
  variant = "primary",
  className = "",
  disabled = false,
}) {
  const classes = `craftora-button ${variant === "outline" ? "btn-outline" : "btn-primary"} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children || "Explore"} <ArrowRight size={16} />
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={classes}
      disabled={disabled}
    >
      {children} <ArrowRight size={16} />
    </button>
  );
}

export default Button;
