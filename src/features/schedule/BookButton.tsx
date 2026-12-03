interface BookButtonProps {
  booked: boolean;
  onToggle: () => void;
}

export function BookButton({ booked, onToggle }: BookButtonProps) {
  return (
    <button type="button" className={booked ? "book-button booked" : "book-button"} onClick={onToggle}>
      {booked ? "Booked ✓ · Cancel" : "Book"}
    </button>
  );
}
