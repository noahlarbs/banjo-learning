import { useEffect } from 'preact/hooks';
import { currentKey, setKey, startKey } from '../lib/key';
import { KEYS } from '../lib/music/keys';

export default function KeyPicker() {
  useEffect(startKey, []);
  return (
    <fieldset class="choices">
      <legend>Key</legend>
      {KEYS.map((key) => (
        <label key={key}>
          <input
            type="radio"
            name="key"
            value={key}
            checked={currentKey.value === key}
            onChange={() => setKey(key)}
          />
          <span>{key}</span>
        </label>
      ))}
    </fieldset>
  );
}
