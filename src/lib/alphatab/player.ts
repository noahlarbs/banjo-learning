import { AlphaTabApi, NotationElement, midi, synth } from '@coderline/alphatab';
import { withBase } from '../url';
import { fixFifthString } from './fifthString';

/** Draws a tab inside `root` and wires up its Play button. */
export function setUpPlayer(root: HTMLElement): void {
  const sheet = root.querySelector<HTMLElement>('[data-sheet]')!;
  const button = root.querySelector<HTMLButtonElement>('button')!;

  fixFifthString();
  const api = new AlphaTabApi(sheet, {
    core: {
      fontDirectory: withBase('font/'),
      // The 5th string fix lives on this page, so drawing has to happen here too.
      useWorkers: false,
      // Tabs are short, so draw them all at once. Printing needs that too.
      enableLazyLoading: false,
    },
    display: { staveProfile: 'tab' },
    notation: {
      // Stems and beams show how long each note lasts.
      rhythmMode: 'ShowWithBars',
      elements: new Map([
        [NotationElement.ScoreTitle, false],
        [NotationElement.GuitarTuning, false],
        [NotationElement.TrackNames, false],
        [NotationElement.EffectDynamics, false],
        [NotationElement.EffectTempo, false],
      ]),
    },
    player: { playerMode: 'EnabledSynthesizer', scrollMode: 'off' },
  });

  let soundRequested = false;
  let soundLoaded = false;

  const show = (state: 'ready' | 'loading' | 'playing' | 'failed') => {
    root.dataset.state = state;
    button.disabled = state === 'loading';
    button.textContent = {
      ready: 'Play',
      loading: 'Loading sound…',
      playing: 'Stop',
      failed: 'Sound failed. Reload the page.',
    }[state];
  };

  // The browser tests read this to check which notes will really sound.
  api.midiLoad.on((file) => {
    const keys = file.events.flatMap((e) => (e instanceof midi.NoteOnEvent ? [e.noteKey] : []));
    root.dataset.notes = keys.filter((k, i) => k !== keys[i - 1]).join(' ');
  });
  api.playerReady.on(() => {
    soundLoaded = true;
    show('playing');
    api.play();
  });
  api.playerStateChanged.on((e) => {
    show(e.state === synth.PlayerState.Playing ? 'playing' : 'ready');
  });
  api.playerPositionChanged.on((e) => {
    root.dataset.time = String(Math.round(e.currentTime));
  });
  api.error.on(() => {
    if (soundRequested && !soundLoaded) show('failed');
  });

  button.addEventListener('click', () => {
    if (soundLoaded) {
      if (root.dataset.state === 'playing') api.stop();
      else api.play();
    } else if (!soundRequested) {
      // The sound file is about 1 MB, so it only loads when someone wants to hear it.
      soundRequested = true;
      show('loading');
      api.loadSoundFontFromUrl(withBase('soundfont/sonivox.sf3'), false);
    }
  });

  api.tex(root.dataset.tex!);
  show('ready');
}
