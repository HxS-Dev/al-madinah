// Hidden from humans; bots that auto-fill every field give themselves away.
const HoneypotField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <div style={{ left: '-9999px', position: 'absolute' }} aria-hidden="true">
    <label>
      Website
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  </div>
);

export default HoneypotField;
