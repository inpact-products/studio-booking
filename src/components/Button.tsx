interface ButtonProps {
  label: string;
  variant: "primary" | "secondary" | "danger";
}

export function Button({ label, variant }: ButtonProps) {
  return (
    <button type="button" className={"btn btn-" + variant}>
      {label}
    </button>
  );
}
