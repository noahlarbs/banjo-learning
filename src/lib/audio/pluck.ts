/** A small plucked string sound (the Karplus-Strong method), so drills need no sound file. */

let context: AudioContext | undefined;

function stringBuffer(audio: AudioContext, midi: number): AudioBuffer {
  const rate = audio.sampleRate;
  const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
  const buffer = audio.createBuffer(1, Math.round(rate * 1.2), rate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] =
      i <= period
        ? Math.random() * 2 - 1
        : 0.498 * (samples[i - period]! + samples[i - period - 1]!);
  }
  return buffer;
}

/** The audio clock, in seconds. Starts the sound, so call it from a tap. */
export function audioNow(): number {
  context ??= new AudioContext();
  void context.resume();
  return context.currentTime;
}

/** Plucks one note at a time on the audio clock. With `length`, the note is stopped after that many seconds. */
export function pluckAt(midi: number, when: number, volume = 0.2, length?: number): void {
  context ??= new AudioContext();
  const source = context.createBufferSource();
  source.buffer = stringBuffer(context, midi);
  const gain = context.createGain();
  gain.gain.value = volume;
  if (length !== undefined) {
    // A quick fade, like a finger stopping the string.
    gain.gain.setValueAtTime(volume, when + length);
    gain.gain.linearRampToValueAtTime(0, when + length + 0.03);
  }
  source.connect(gain).connect(context.destination);
  source.start(when);
}

/**
 * Plucks a note, then bends its pitch to `to` without plucking again, like a slide or a choke.
 * The bend starts `after` seconds in and takes `over` seconds.
 */
export function pluckBend(
  midi: number,
  to: number,
  when: number,
  after: number,
  over: number,
  volume = 0.22,
): void {
  context ??= new AudioContext();
  const source = context.createBufferSource();
  source.buffer = stringBuffer(context, midi);
  source.playbackRate.setValueAtTime(1, when + after);
  source.playbackRate.linearRampToValueAtTime(2 ** ((to - midi) / 12), when + after + over);
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(context.destination);
  source.start(when);
}

/** Strums each chord in turn. Call it from a tap, or phones stay silent. */
export function strum(chords: number[][]): void {
  context ??= new AudioContext();
  void context.resume();
  chords.forEach((chord, at) => {
    chord.forEach((midi, string) => {
      const source = context!.createBufferSource();
      source.buffer = stringBuffer(context!, midi);
      const volume = context!.createGain();
      volume.gain.value = 0.2;
      source.connect(volume).connect(context!.destination);
      source.start(context!.currentTime + at * 1.3 + string * 0.03);
    });
  });
}
