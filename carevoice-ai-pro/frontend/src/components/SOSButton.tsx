interface Props {
  onTrigger: () => void;
}

export function SOSButton({ onTrigger }: Props) {
  return (
    <button className="btn danger" onClick={onTrigger} aria-label="Emergency SOS Help">
      SOS HELP
    </button>
  );
}
