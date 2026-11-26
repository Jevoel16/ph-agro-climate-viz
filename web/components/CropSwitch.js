"use client";
export const CROPS = ["Palay", "Corn"];

export default function CropSwitch({ value, onChange, name = "crop" }) {
  return (
    <fieldset className="field">
      <legend>Crop</legend>
      <div className="segmented">
        {CROPS.map((crop) => (
          <label key={crop}>
            <input type="radio" name={name} value={crop} checked={value === crop} onChange={() => onChange(crop)} />
            <span>{crop}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
