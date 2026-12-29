import { useEffect, useRef, useState } from "react";
import { localGet, localSet } from "../../../storage";
import { tone } from "../tone";

export function useSound() {
  const [enabled, set] = useState(() => localGet("nf-play-sound", true));
  const ref = useRef<AudioContext | null>(null);
  function stop() {
    const ctx = ref.current;
    ref.current = null;
    if (ctx) void ctx.close();
  }
  useEffect(() => stop, []);
  function play(cue: "key" | "reset" | "error" | "success", index = 0) {
    try {
      const ctx = ref.current ?? (ref.current = new AudioContext());
      if (ctx.state !== "running") void ctx.resume().catch(() => set(false));
      const notes =
        cue === "success"
          ? [523, 659, 784, 1047]
          : cue === "error"
            ? [294, 220]
            : cue === "reset"
              ? [392, 294]
              : [[392, 440, 523, 587, 659][index % 5]];
      notes.forEach((hz, i) =>
        tone(
          ctx,
          hz,
          ctx.currentTime + i * 0.09,
          cue === "key" ? 0.09 : 0.22,
          0.035,
        ),
      );
    } catch {
      set(false);
    }
  }
  return {
    enabled,
    toggleSound() {
      localSet("nf-play-sound", !enabled);
      set(!enabled);
      if (enabled) stop();
      else play("key");
    },
    play: enabled ? play : () => {},
  };
}
