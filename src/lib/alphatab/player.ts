import { effect } from '@preact/signals';
import { AlphaTabApi, NotationElement, PlayerMode, midi, model, synth } from '@coderline/alphatab';
import { currentKey, startKey } from '../key';
import { isChordNote, layerTex, type Layer } from '../tabs/melody';
import { planMove } from '../tabs/move';
import { banjoString, notes, readScore } from '../tabs/score';
import type { Tab } from '../tabs/schema';
import { withBase } from '../url';
import { fixFifthString } from './fifthString';

const INK = '#0a1540';
/** Melody notes, when "Show the melody" is on. Dark red stands out from the navy ink. */
const MELODY = '#b3261e';
/** Melody notes outside their bar's chord, in tabs with a chord chart. */
const PASSING = '#1d5fa8';

/** Stops the one tab that can make sound, and frees its audio. Phones only allow a few. */
let releaseActive: (() => void) | undefined;

/** Draws a tab inside `root` and wires up its controls. */
export function setUpPlayer(root: HTMLElement): void {
  const tab = JSON.parse(root.dataset.tab!) as Tab;
  const sheet = root.querySelector<HTMLElement>('[data-sheet]')!;
  const button = root.querySelector<HTMLButtonElement>('button')!;
  const moved = root.querySelector<HTMLElement>('[data-moved]')!;
  const speed = root.querySelector<HTMLSelectElement>('select')!;
  const toggle = (name: string) => root.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  // Only melody tabs have these.
  const layerPick = root.querySelector<HTMLSelectElement>('select[name="layer"]');
  const showMelody = root.querySelector<HTMLInputElement>('[name="show-melody"]');

  fixFifthString();
  const api = new AlphaTabApi(sheet, {
    core: {
      fontDirectory: withBase('font/'),
      // The 5th string fix lives on this page, so drawing has to happen here too.
      useWorkers: false,
      // Tabs are short, so draw them all at once. Printing needs that too.
      enableLazyLoading: false,
    },
    display: {
      staveProfile: 'tab',
      // The same dark navy as the page's text.
      resources: {
        mainGlyphColor: INK,
        secondaryGlyphColor: INK,
        staffLineColor: '#8b93ad',
        barSeparatorColor: INK,
        barNumberColor: INK,
      },
    },
    notation: {
      // Stems and beams show how long each note lasts.
      rhythmMode: 'ShowWithBars',
      elements: new Map([
        [NotationElement.ScoreTitle, false],
        [NotationElement.GuitarTuning, false],
        [NotationElement.TrackNames, false],
        [NotationElement.EffectDynamics, false],
        [NotationElement.EffectTempo, false],
        [NotationElement.EffectCapo, false],
      ]),
    },
    // No player yet. It is made on the first Play tap, so no sound file loads before that.
    player: {
      playerMode: 'Disabled',
      scrollMode: 'off',
      soundFont: withBase('soundfont/sonivox.sf3'),
    },
  });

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

  const applyControls = () => {
    api.playbackSpeed = Number(speed.value);
    api.isLooping = toggle('loop').checked;
    api.metronomeVolume = toggle('metronome').checked ? 1 : 0;
    api.countInVolume = toggle('count-in').checked ? 1 : 0;
  };

  let live = false;
  const setMode = (mode: PlayerMode) => {
    live = mode !== PlayerMode.Disabled;
    api.settings.player.playerMode = mode;
    api.updateSettings();
  };
  const release = () => {
    api.stop();
    setMode(PlayerMode.Disabled);
    show('ready');
  };

  let lastKey: Tab['key'] = tab.key;

  /** Draws the tab as it should be played in `key`, with the melody layer picked. */
  const draw = (key: Tab['key']) => {
    lastKey = key;
    const layer = (layerPick?.value ?? 'all') as Layer;
    const score = readScore({ ...tab, tex: layerTex(tab.tex, layer) });
    const all = notes(score);
    let colored = 0;
    let passing = 0;
    if (showMelody?.checked) {
      for (const note of all) {
        if (note.accentuated === model.AccentuationType.None) continue;
        // With a chord chart, notes outside their bar's chord are passing notes, in blue.
        const chord = tab.chart?.[note.beat.voice.bar.index];
        const isPassing = chord !== undefined && !isChordNote(chord, banjoString(note), note.fret);
        note.style = new model.NoteStyle();
        note.style.colors.set(
          model.NoteSubElement.GuitarTabFretNumber,
          model.Color.fromJson(isPassing ? PASSING : MELODY),
        );
        colored++;
        if (isPassing) passing++;
      }
    }
    // The browser tests read how many melody notes are colored, and how many are passing notes.
    if (layerPick) root.dataset.melodyShown = String(colored);
    if (tab.chart) root.dataset.passingShown = String(passing);
    root.dataset.layer = layer;
    const move = planMove(
      tab,
      key,
      all.map((n) => ({ string: banjoString(n), fret: n.fret })),
    );
    for (const note of all) note.fret += move.shift;
    score.tracks[0]!.staves[0]!.capo = move.capo;
    moved.textContent = move.message;
    if (live) api.stop();
    api.renderScore(score);
  };

  // The browser tests read this to check which notes will really sound.
  api.midiLoad.on((file) => {
    const keys = file.events.flatMap((e) => (e instanceof midi.NoteOnEvent ? [e.noteKey] : []));
    root.dataset.notes = keys.filter((k, i) => k !== keys[i - 1]).join(' ');
  });
  // The PDF script waits for this.
  api.renderFinished.on(() => {
    root.dataset.rendered = 'yes';
  });
  api.playerReady.on(() => {
    applyControls();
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
    if (root.dataset.state === 'loading') show('failed');
  });

  button.addEventListener('click', () => {
    if (live) {
      if (root.dataset.state === 'playing') api.stop();
      else api.play();
      return;
    }
    releaseActive?.();
    releaseActive = release;
    show('loading');
    setMode(PlayerMode.EnabledSynthesizer);
  });
  root.addEventListener('change', (event) => {
    // A new melody layer, or showing the melody, needs a fresh drawing and sound.
    if (event.target === layerPick || event.target === showMelody) draw(lastKey);
    else if (live) applyControls();
  });

  if (root.hasAttribute('data-follow-key')) {
    startKey();
    effect(() => draw(currentKey.value));
  } else {
    draw(tab.key);
  }
  show('ready');
}
