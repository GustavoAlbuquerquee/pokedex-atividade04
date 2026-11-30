import { useCallback, useEffect, useState } from "react";

export const JSON_CODEC = Object.freeze({
  serialize: JSON.stringify,
  deserialize: JSON.parse,
});

export const TEXT_CODEC = Object.freeze({
  serialize: String,
  deserialize: String,
});

export default function useLocalStorage(key, initialValue, codec = JSON_CODEC) {
  const { serialize, deserialize } = codec;

  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initialValue : deserialize(raw);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, serialize(value));
    } catch {
    }
  }, [key, value, serialize]);

  useEffect(() => {
    function onStorage(event) {
      if (event.key !== key || event.newValue === null) return;
      try {
        setValue(deserialize(event.newValue));
      } catch {
      }
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, deserialize]);

  const reset = useCallback(() => setValue(initialValue), [initialValue]);

  return [value, setValue, reset];
}
