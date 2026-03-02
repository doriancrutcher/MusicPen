import React, { useState, useEffect } from 'react';
import { Music, Keyboard, Play, Save, Download, X, Upload, FileText, GraduationCap } from 'lucide-react';

// NOTE_MAP aligned to the grand staff drawn below.
// Treble staff lines: 140 (bottom) -> 60 (top)
// Bass staff lines:   280 (bottom) -> 200 (top)
const NOTE_MAP = {
  // Bass clef (lines: G2–B2–D3–F3–A3)
  C2: { y: 320, ledgerLines: [320, 300], clef: 'bass' },
  D2: { y: 310, ledgerLines: [300], clef: 'bass' },
  E2: { y: 300, ledgerLines: [300], clef: 'bass' },
  F2: { y: 290, ledgerLines: [], clef: 'bass' }, // space below bottom line
  G2: { y: 280, ledgerLines: [], clef: 'bass' }, // bottom line
  A2: { y: 270, ledgerLines: [], clef: 'bass' }, // space
  B2: { y: 260, ledgerLines: [], clef: 'bass' }, // line
  C3: { y: 250, ledgerLines: [], clef: 'bass' }, // space
  D3: { y: 240, ledgerLines: [], clef: 'bass' }, // line
  E3: { y: 230, ledgerLines: [], clef: 'bass' }, // space
  F3: { y: 220, ledgerLines: [], clef: 'bass' }, // line
  G3: { y: 210, ledgerLines: [], clef: 'bass' }, // space
  A3: { y: 200, ledgerLines: [], clef: 'bass' }, // top line
  B3: { y: 190, ledgerLines: [], clef: 'bass' }, // space above

  // Treble clef (lines: E4–G4–B4–D5–F5)
  C4: { y: 160, ledgerLines: [160], clef: 'treble' }, // ledger below
  D4: { y: 150, ledgerLines: [160], clef: 'treble' }, // space below staff
  E4: { y: 140, ledgerLines: [], clef: 'treble' }, // bottom line
  F4: { y: 130, ledgerLines: [], clef: 'treble' }, // space
  G4: { y: 120, ledgerLines: [], clef: 'treble' }, // line
  A4: { y: 110, ledgerLines: [], clef: 'treble' }, // space
  B4: { y: 100, ledgerLines: [], clef: 'treble' }, // line
  C5: { y: 90, ledgerLines: [], clef: 'treble' },  // space
  D5: { y: 80, ledgerLines: [], clef: 'treble' },  // line
  E5: { y: 70, ledgerLines: [], clef: 'treble' },  // space
  F5: { y: 60, ledgerLines: [], clef: 'treble' },  // top line
  G5: { y: 50, ledgerLines: [], clef: 'treble' },  // space above
  A5: { y: 40, ledgerLines: [40], clef: 'treble' }, // ledger above
  B5: { y: 30, ledgerLines: [40], clef: 'treble' },
  C6: { y: 20, ledgerLines: [40, 20], clef: 'treble' }
};

const FREQUENCIES = {
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5
};

// Chord definitions for detection (ordered by specificity - more specific first)
const CHORD_PATTERNS = {
  // 7th chords - dominant (most common)
  'C7': { notes: ['C', 'E', 'G', 'Bb'], quality: 'dominant7', priority: 4 },
  'D7': { notes: ['D', 'F#', 'A', 'C'], quality: 'dominant7', priority: 4 },
  'E7': { notes: ['E', 'G#', 'B', 'D'], quality: 'dominant7', priority: 4 },
  'F7': { notes: ['F', 'A', 'C', 'Eb'], quality: 'dominant7', priority: 4 },
  'G7': { notes: ['G', 'B', 'D', 'F'], quality: 'dominant7', priority: 4 },
  'A7': { notes: ['A', 'C#', 'E', 'G'], quality: 'dominant7', priority: 4 },
  'B7': { notes: ['B', 'D#', 'F#', 'A'], quality: 'dominant7', priority: 4 },
  // Major 7th
  'Cmaj7': { notes: ['C', 'E', 'G', 'B'], quality: 'major7', priority: 4 },
  'Dmaj7': { notes: ['D', 'F#', 'A', 'C#'], quality: 'major7', priority: 4 },
  'Emaj7': { notes: ['E', 'G#', 'B', 'D#'], quality: 'major7', priority: 4 },
  'Fmaj7': { notes: ['F', 'A', 'C', 'E'], quality: 'major7', priority: 4 },
  'Gmaj7': { notes: ['G', 'B', 'D', 'F#'], quality: 'major7', priority: 4 },
  'Amaj7': { notes: ['A', 'C#', 'E', 'G#'], quality: 'major7', priority: 4 },
  'Bmaj7': { notes: ['B', 'D#', 'F#', 'A#'], quality: 'major7', priority: 4 },
  // Minor 7th
  'Cm7': { notes: ['C', 'Eb', 'G', 'Bb'], quality: 'minor7', priority: 4 },
  'Dm7': { notes: ['D', 'F', 'A', 'C'], quality: 'minor7', priority: 4 },
  'Em7': { notes: ['E', 'G', 'B', 'D'], quality: 'minor7', priority: 4 },
  'Fm7': { notes: ['F', 'Ab', 'C', 'Eb'], quality: 'minor7', priority: 4 },
  'Gm7': { notes: ['G', 'Bb', 'D', 'F'], quality: 'minor7', priority: 4 },
  'Am7': { notes: ['A', 'C', 'E', 'G'], quality: 'minor7', priority: 4 },
  'Bm7': { notes: ['B', 'D', 'F#', 'A'], quality: 'minor7', priority: 4 },
  // Diminished 7th
  'Cdim7': { notes: ['C', 'Eb', 'Gb', 'A'], quality: 'diminished7', priority: 4 },
  'Ddim7': { notes: ['D', 'F', 'Ab', 'B'], quality: 'diminished7', priority: 4 },
  // Half-diminished 7th (m7b5)
  'Cm7b5': { notes: ['C', 'Eb', 'Gb', 'Bb'], quality: 'halfDiminished7', priority: 4 },
  'Dm7b5': { notes: ['D', 'F', 'Ab', 'C'], quality: 'halfDiminished7', priority: 4 },
  // Major chords (triads)
  'C': { notes: ['C', 'E', 'G'], quality: 'major', priority: 3 },
  'D': { notes: ['D', 'F#', 'A'], quality: 'major', priority: 3 },
  'E': { notes: ['E', 'G#', 'B'], quality: 'major', priority: 3 },
  'F': { notes: ['F', 'A', 'C'], quality: 'major', priority: 3 },
  'G': { notes: ['G', 'B', 'D'], quality: 'major', priority: 3 },
  'A': { notes: ['A', 'C#', 'E'], quality: 'major', priority: 3 },
  'B': { notes: ['B', 'D#', 'F#'], quality: 'major', priority: 3 },
  // Minor chords (triads)
  'Cm': { notes: ['C', 'Eb', 'G'], quality: 'minor', priority: 3 },
  'Dm': { notes: ['D', 'F', 'A'], quality: 'minor', priority: 3 },
  'Em': { notes: ['E', 'G', 'B'], quality: 'minor', priority: 3 },
  'Fm': { notes: ['F', 'Ab', 'C'], quality: 'minor', priority: 3 },
  'Gm': { notes: ['G', 'Bb', 'D'], quality: 'minor', priority: 3 },
  'Am': { notes: ['A', 'C', 'E'], quality: 'minor', priority: 3 },
  'Bm': { notes: ['B', 'D', 'F#'], quality: 'minor', priority: 3 },
  // Diminished (triads)
  'Cdim': { notes: ['C', 'Eb', 'Gb'], quality: 'diminished', priority: 3 },
  'Ddim': { notes: ['D', 'F', 'Ab'], quality: 'diminished', priority: 3 },
  // Augmented
  'Caug': { notes: ['C', 'E', 'G#'], quality: 'augmented', priority: 3 },
  'Faug': { notes: ['F', 'A', 'C#'], quality: 'augmented', priority: 3 },
  // Sus chords
  'Csus2': { notes: ['C', 'D', 'G'], quality: 'sus2', priority: 3 },
  'Csus4': { notes: ['C', 'F', 'G'], quality: 'sus4', priority: 3 },
  'Dsus2': { notes: ['D', 'E', 'A'], quality: 'sus2', priority: 3 },
  'Dsus4': { notes: ['D', 'G', 'A'], quality: 'sus4', priority: 3 },
  'Gsus2': { notes: ['G', 'A', 'D'], quality: 'sus2', priority: 3 },
  'Gsus4': { notes: ['G', 'C', 'D'], quality: 'sus4', priority: 3 },
};

// Normalize note names (remove octave, handle enharmonics)
const normalizeNote = (pitch) => {
  if (!pitch) return null;
  // Extract note name (letter + optional accidental)
  const match = pitch.match(/^([A-G])([#b]?)/);
  if (!match) return null;
  const [, letter, accidental] = match;
  const note = accidental ? `${letter}${accidental}` : letter;
  
  // Normalize enharmonics to sharps (for consistency)
  const enharmonicMap = {
    'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
    'E#': 'F', 'B#': 'C', 'Fb': 'E', 'Cb': 'B'
  };
  return enharmonicMap[note] || note;
};

// Detect chord from an array of pitches
const detectChord = (pitches) => {
  if (!pitches || pitches.length < 2) return null;
  
  const normalized = pitches.map(normalizeNote).filter(Boolean);
  if (normalized.length < 2) return null;
  
  const uniqueNotes = [...new Set(normalized)];
  
  // Collect all matching chords with their scores
  const matches = [];
  
  for (const [chordName, pattern] of Object.entries(CHORD_PATTERNS)) {
    const patternNotes = pattern.notes.map(n => normalizeNote(n) || n);
    
    // Check if all pattern notes are present
    const hasAllNotes = patternNotes.every(note => uniqueNotes.includes(note));
    
    if (hasAllNotes) {
      const extraNotes = uniqueNotes.filter(n => !patternNotes.includes(n));
      const missingNotes = patternNotes.filter(n => !uniqueNotes.includes(n));
      
      // Calculate match score (higher is better)
      let score = (pattern.priority || 3) * 10;
      
      // Perfect match gets bonus
      if (extraNotes.length === 0 && missingNotes.length === 0) {
        score += 20;
      }
      
      // Allow some flexibility:
      // - 7th chords: allow 1-2 extra notes (for 9ths, 11ths, etc.)
      // - Triads: allow 1 extra note (for 7th, 9th, etc.) but prefer exact match
      // - Allow missing notes only if we have extra notes (inversions/voicings)
      const noteCount = uniqueNotes.length;
      const patternCount = patternNotes.length;
      
      if (patternCount === 4) {
        // 7th chord: allow 0-2 extra notes
        if (extraNotes.length <= 2 && noteCount >= 4) {
          score -= extraNotes.length * 2; // Penalize extra notes slightly
          matches.push({ chordName, score, extraNotes: extraNotes.length });
        }
      } else if (patternCount === 3) {
        // Triad: prefer exact match, but allow 1-2 extra notes
        if (extraNotes.length <= 2) {
          score -= extraNotes.length * 5; // Heavier penalty for triads with extra notes
          matches.push({ chordName, score, extraNotes: extraNotes.length });
        }
      } else {
        // Other chord types
        if (extraNotes.length <= 1) {
          matches.push({ chordName, score, extraNotes: extraNotes.length });
        }
      }
    }
  }
  
  // Return the best match (highest score, or if tied, fewer extra notes)
  if (matches.length === 0) return null;
  
  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.extraNotes - b.extraNotes;
  });
  
  return matches[0].chordName;
};

let audioCtx = null;
const playNote = (pitch) => {
  const freq = FREQUENCIES[pitch];
  if (!freq) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
  } catch {
    // ignore
  }
};

// Simple rhythmic model: 4/4 time, durations in beats and seconds
const TIME_SIGNATURE = { beatsPerBar: 4, beatUnit: 4 };

const DURATION_BEATS = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5
};

const DURATION_SECONDS = {
  whole: 1.6,
  half: 0.8,
  quarter: 0.4,
  eighth: 0.2
};

// Key signature definitions (which notes are sharp/flat in each key)
const KEY_SIGNATURES = {
  // Sharp keys
  'C': { sharps: [], flats: [] },
  'G': { sharps: ['F'], flats: [] },
  'D': { sharps: ['F', 'C'], flats: [] },
  'A': { sharps: ['F', 'C', 'G'], flats: [] },
  'E': { sharps: ['F', 'C', 'G', 'D'], flats: [] },
  'B': { sharps: ['F', 'C', 'G', 'D', 'A'], flats: [] },
  'F#': { sharps: ['F', 'C', 'G', 'D', 'A', 'E'], flats: [] },
  'C#': { sharps: ['F', 'C', 'G', 'D', 'A', 'E', 'B'], flats: [] },
  // Flat keys
  'F': { sharps: [], flats: ['B'] },
  'Bb': { sharps: [], flats: ['B', 'E'] },
  'Eb': { sharps: [], flats: ['B', 'E', 'A'] },
  'Ab': { sharps: [], flats: ['B', 'E', 'A', 'D'] },
  'Db': { sharps: [], flats: ['B', 'E', 'A', 'D', 'G'] },
  'Gb': { sharps: [], flats: ['B', 'E', 'A', 'D', 'G', 'C'] },
  'Cb': { sharps: [], flats: ['B', 'E', 'A', 'D', 'G', 'C', 'F'] }
};

// Extract accidental from pitch (returns 'sharp', 'flat', or null)
const getAccidentalFromPitch = (pitch) => {
  if (!pitch) return null;
  if (pitch.includes('#')) return 'sharp';
  if (pitch.includes('b')) return 'flat';
  return null;
};

// Get note name without octave (e.g., 'C#4' -> 'C#')
const getNoteName = (pitch) => {
  if (!pitch) return null;
  const match = pitch.match(/^([A-G][#b]?)/);
  return match ? match[1] : null;
};

// Check if a note needs an accidental in the current key
const needsAccidental = (pitch, key) => {
  const noteName = getNoteName(pitch);
  if (!noteName) return false;
  const letter = noteName[0];
  const accidental = getAccidentalFromPitch(pitch);
  
  const keyInfo = KEY_SIGNATURES[key] || KEY_SIGNATURES['C'];
  
  // If note has a sharp
  if (accidental === 'sharp') {
    // If this note is already sharped in the key signature, no accidental needed
    if (keyInfo.sharps.includes(letter)) return false;
    // Otherwise, show the sharp
    return true;
  }
  
  // If note has a flat
  if (accidental === 'flat') {
    // If this note is already flatted in the key signature, no accidental needed
    if (keyInfo.flats.includes(letter)) return false;
    // Otherwise, show the flat
    return true;
  }
  
  // Natural note (no accidental)
  // If the key signature modifies this note, we need to show a natural sign
  if (keyInfo.sharps.includes(letter) || keyInfo.flats.includes(letter)) {
    return true; // Show natural sign
  }
  
  // Natural note in a key that doesn't modify it - no accidental needed
  return false;
};

export default function App() {
  const [composition, setComposition] = useState([{ treble: [], bass: [] }]);
  const [selectedBar, setSelectedBar] = useState(0);
  const [noteDuration, setNoteDuration] = useState('quarter');
  const [composerClef, setComposerClef] = useState('treble');
  const [pitchInput, setPitchInput] = useState('C4');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingNoteId, setPlayingNoteId] = useState(null);

  const [heldLetter, setHeldLetter] = useState(null);
  const [pendingOctave, setPendingOctave] = useState(null);
  const [overlaySelection, setOverlaySelection] = useState([]);
  const [layerMode, setLayerMode] = useState(false);
  const [layerPitches, setLayerPitches] = useState([]);
  const [insertBeat, setInsertBeat] = useState(null);
  const [history, setHistory] = useState([]);
  const [accidental, setAccidental] = useState(null); // 'sharp', 'flat', or null
  const [keySignature, setKeySignature] = useState('C'); // Key signature for the whole song
  const [saveStatus, setSaveStatus] = useState(null); // 'saved' or null
  const [practiceMode, setPracticeMode] = useState(false); // Practice mode toggle
  const [practiceIndex, setPracticeIndex] = useState(0); // Current note index in practice
  const [practiceNotes, setPracticeNotes] = useState([]); // Flattened notes for practice
  const [practiceFeedback, setPracticeFeedback] = useState(null); // 'correct' or 'wrong'
  const [practiceScore, setPracticeScore] = useState({ correct: 0, total: 0 });

  const snapshot = (state) =>
    state.map((bar) => ({
      treble: [...bar.treble],
      bass: [...bar.bass]
    }));

  const getCurrentBeat = (bar) => {
    // Whole notes always start at the beginning of the bar in 4/4
    if (noteDuration === 'whole') return 0;
    if (insertBeat !== null && insertBeat !== undefined) return insertBeat;
    const usedBeats = [...bar.treble, ...bar.bass].reduce(
      (sum, n) => sum + (DURATION_BEATS[n.duration] || 0),
      0
    );
    return usedBeats % TIME_SIGNATURE.beatsPerBar;
  };

  // Apply accidental to a base pitch (e.g., "C4" + sharp = "C#4")
  const applyAccidental = (basePitch) => {
    if (!accidental) return basePitch;
    const letter = basePitch[0];
    const octave = basePitch.slice(1);
    
    // Handle enharmonic equivalents
    const sharpMap = {
      'C': 'C#', 'D': 'D#', 'E': 'F', 'F': 'F#', 'G': 'G#', 'A': 'A#', 'B': 'C'
    };
    const flatMap = {
      'C': 'B', 'D': 'Db', 'E': 'Eb', 'F': 'E', 'G': 'Gb', 'A': 'Ab', 'B': 'Bb'
    };
    
    if (accidental === 'sharp') {
      const sharpNote = sharpMap[letter];
      // Handle octave changes for E# -> F and B# -> C
      if (letter === 'E' || letter === 'B') {
        const newOctave = parseInt(octave) + (letter === 'B' ? 1 : 0);
        return `${sharpNote}${newOctave}`;
      }
      return `${sharpNote}${octave}`;
    } else if (accidental === 'flat') {
      const flatNote = flatMap[letter];
      // Handle octave changes for Cb -> B
      if (letter === 'C') {
        const newOctave = parseInt(octave) - 1;
        return `${flatNote}${newOctave}`;
      }
      return `${flatNote}${octave}`;
    }
    return basePitch;
  };

  const addNote = (pitch) => {
    // Apply accidental if set
    const finalPitch = applyAccidental(pitch);
    const def = NOTE_MAP[finalPitch];
    if (!def) {
      // Try without accidental if the accidental version doesn't exist
      const def2 = NOTE_MAP[pitch];
      if (!def2) return;
      setHistory((prev) => [...prev, snapshot(composition)]);
      setComposition((prev) => {
        const next = [...prev];
        const bar = { ...next[selectedBar] };
        const beatPos = getCurrentBeat(bar);
        const note = { pitch, duration: noteDuration, beat: beatPos };
        if (def2.clef === 'treble') {
          bar.treble = [...bar.treble, note];
        } else {
          bar.bass = [...bar.bass, note];
        }
        next[selectedBar] = bar;
        return next;
      });
      // Clear accidental after placement
      setAccidental(null);
      return;
    }
    setHistory((prev) => [...prev, snapshot(composition)]);
    setComposition((prev) => {
      const next = [...prev];
      const bar = { ...next[selectedBar] };
      const beatPos = getCurrentBeat(bar);
      const note = { pitch: finalPitch, duration: noteDuration, beat: beatPos };
      if (def.clef === 'treble') {
        bar.treble = [...bar.treble, note];
      } else {
        bar.bass = [...bar.bass, note];
      }
      next[selectedBar] = bar;
      return next;
    });
    // Clear accidental after placement
    setAccidental(null);
  };

  const handlePlaceFromInput = () => {
    const raw = pitchInput.trim().toUpperCase();
    if (!raw) return;
    if (!NOTE_MAP[raw]) return;
    if (layerMode) {
      setLayerPitches((prev) => [...prev, raw]);
    } else {
      addNote(raw);
    }
  };

  const handlePlaceSpread = () => {
    if (!overlaySelection.length) return;
    addChordAtCurrentBeat(overlaySelection);
    setOverlaySelection([]);
    setHeldLetter(null);
    setPendingOctave(null);
  };

  const handleAddBar = () => {
    setHistory((prev) => [...prev, snapshot(composition)]);
    setComposition((prev) => [...prev, { treble: [], bass: [] }]);
    setSelectedBar((b) => b + 1);
  };

  const handleDeleteLastNote = () => {
    const current = composition[selectedBar];
    if (!current) return;
    const all = [
      ...current.treble.map((n, idx) => ({ ...n, clef: 'treble', idx })),
      ...current.bass.map((n, idx) => ({ ...n, clef: 'bass', idx }))
    ];
    if (!all.length) return;
    // pick most recent by beat, then index
    const last = all.reduce((a, b) => {
      const beatA = typeof a.beat === 'number' ? a.beat : 0;
      const beatB = typeof b.beat === 'number' ? b.beat : 0;
      if (beatB > beatA) return b;
      if (beatB < beatA) return a;
      return b.idx > a.idx ? b : a;
    });
    setHistory((prev) => [...prev, snapshot(composition)]);
    setComposition((prev) => {
      const next = snapshot(prev);
      const bar = next[selectedBar];
      if (!bar) return prev;
      if (last.clef === 'treble') {
        bar.treble.splice(last.idx, 1);
      } else {
        bar.bass.splice(last.idx, 1);
      }
      return next;
    });
  };

  const handleUndo = () => {
    setHistory((prev) => {
      if (!prev.length) return prev;
      const last = prev[prev.length - 1];
      setComposition(snapshot(last));
      return prev.slice(0, -1);
    });
  };

  const handleSave = () => {
    try {
      const data = {
        composition,
        selectedBar,
        keySignature,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('musicPen_composition', JSON.stringify(data));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const handleLoad = () => {
    try {
      const saved = localStorage.getItem('musicPen_composition');
      if (saved) {
        const data = JSON.parse(saved);
        setComposition(data.composition || [{ treble: [], bass: [] }]);
        setSelectedBar(data.selectedBar || 0);
        setKeySignature(data.keySignature || 'C');
        setSaveStatus('loaded');
        setTimeout(() => setSaveStatus(null), 2000);
      }
    } catch (error) {
      console.error('Failed to load:', error);
    }
  };

  // Auto-load on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('musicPen_composition');
      if (saved) {
        const data = JSON.parse(saved);
        setComposition(data.composition || [{ treble: [], bass: [] }]);
        setSelectedBar(data.selectedBar || 0);
        setKeySignature(data.keySignature || 'C');
      }
    } catch (error) {
      console.error('Failed to load:', error);
    }
  }, []);

  // Export composition to JSON file
  const handleExport = () => {
    try {
      const data = {
        composition,
        keySignature,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `music-composition-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSaveStatus('exported');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  // Import composition from JSON file
  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.composition) {
          setComposition(data.composition);
          setKeySignature(data.keySignature || 'C');
          setSelectedBar(0);
          setSaveStatus('imported');
          setTimeout(() => setSaveStatus(null), 2000);
        }
      } catch (error) {
        console.error('Failed to import:', error);
        alert('Failed to import file. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  // Keyboard mapping: computer keys -> piano notes
  // White keys: A, S, D, F, G, H, J (C, D, E, F, G, A, B)
  // Black keys: W, E, T, Y, U (C#, D#, F#, G#, A#)
  const KEYBOARD_TO_NOTE = {
    'a': 'C', 's': 'D', 'd': 'E', 'f': 'F', 'g': 'G', 'h': 'A', 'j': 'B',
    'w': 'C#', 'e': 'D#', 't': 'F#', 'y': 'G#', 'u': 'A#'
  };

  // Get note letter from pitch (e.g., 'C#4' -> 'C#')
  const getNoteLetter = (pitch) => {
    const match = pitch.match(/^([A-G][#b]?)/);
    return match ? match[1] : null;
  };

  // Normalize note for comparison (handle enharmonics)
  const normalizeNoteForPractice = (note) => {
    if (!note) return null;
    // Convert flats to sharps for comparison
    const flatToSharp = {
      'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
      'Cb': 'B', 'Fb': 'E'
    };
    return flatToSharp[note] || note;
  };

  // Initialize practice mode
  const startPractice = () => {
    // Flatten all notes from all bars, sorted by bar and beat
    const allNotes = [];
    composition.forEach((bar, barIdx) => {
      [...bar.treble, ...bar.bass].forEach((note) => {
        allNotes.push({
          ...note,
          barIdx,
          id: `${barIdx}-${note.beat}-${note.pitch}`
        });
      });
    });
    
    // Sort by bar, then by beat
    allNotes.sort((a, b) => {
      if (a.barIdx !== b.barIdx) return a.barIdx - b.barIdx;
      return (a.beat || 0) - (b.beat || 0);
    });

    if (allNotes.length === 0) {
      alert('No notes to practice! Add some notes first.');
      return;
    }

    setPracticeNotes(allNotes);
    setPracticeIndex(0);
    setPracticeScore({ correct: 0, total: 0 });
    setPracticeMode(true);
  };

  // Handle keyboard input in practice mode
  const handlePracticeKey = (key) => {
    if (!practiceMode || practiceNotes.length === 0) return;
    
    const currentNote = practiceNotes[practiceIndex];
    if (!currentNote) return;

    const pressedNote = KEYBOARD_TO_NOTE[key.toLowerCase()];
    if (!pressedNote) return;

    const expectedNote = getNoteLetter(currentNote.pitch);
    const normalizedPressed = normalizeNoteForPractice(pressedNote);
    const normalizedExpected = normalizeNoteForPractice(expectedNote);

    setPracticeScore(prev => ({ ...prev, total: prev.total + 1 }));

    if (normalizedPressed === normalizedExpected) {
      setPracticeFeedback('correct');
      setPracticeScore(prev => {
        const newScore = { ...prev, correct: prev.correct + 1 };
        
        // Move to next note after short delay
        setTimeout(() => {
          setPracticeIndex(currentIdx => {
            if (currentIdx < practiceNotes.length - 1) {
              return currentIdx + 1;
            } else {
              // Practice complete
              setPracticeMode(false);
              alert(`Practice complete! Score: ${newScore.correct}/${newScore.total}`);
              return currentIdx;
            }
          });
          setPracticeFeedback(null);
        }, 500);
        
        return newScore;
      });
    } else {
      setPracticeFeedback('wrong');
      setTimeout(() => setPracticeFeedback(null), 500);
    }
  };

  const addChordAtCurrentBeat = (pitches) => {
    // Apply accidental to all pitches in the chord
    const withAccidentals = pitches.map(p => applyAccidental(p));
    const valid = withAccidentals.filter((p) => NOTE_MAP[p]);
    if (!valid.length) return;
    setHistory((prev) => [...prev, snapshot(composition)]);
    setComposition((prev) => {
      const next = [...prev];
      const bar = { ...next[selectedBar] };
      const beatPos = getCurrentBeat(bar);
      const trebleNotes = [...bar.treble];
      const bassNotes = [...bar.bass];
      valid.forEach((pitch) => {
        const def = NOTE_MAP[pitch];
        if (!def) return;
        const note = { pitch, duration: noteDuration, beat: beatPos };
        if (def.clef === 'treble') trebleNotes.push(note);
        else bassNotes.push(note);
      });
      bar.treble = trebleNotes;
      bar.bass = bassNotes;
      next[selectedBar] = bar;
      return next;
    });
    // Clear accidental after placement
    setAccidental(null);
  };

  const handlePlay = (startFromBar = 0) => {
    if (isPlaying) return;
    const events = [];
    composition.forEach((bar, barIdx) => {
      // Only include bars from startFromBar onwards
      if (barIdx < startFromBar) return;
      bar.treble.forEach((n, i) =>
        events.push({
          ...n,
          id: `T-${barIdx}-${i}`,
          clef: 'treble',
          barIdx
        })
      );
      bar.bass.forEach((n, i) =>
        events.push({
          ...n,
          id: `B-${barIdx}-${i}`,
          clef: 'bass',
          barIdx
        })
      );
    });
    if (!events.length) return;

    // Group notes that share the same bar and beat so they sound together
    const groupsMap = new Map();
    events.forEach((ev) => {
      const beat = typeof ev.beat === 'number' ? ev.beat : 0;
      const key = `${ev.barIdx}-${beat}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, { barIdx: ev.barIdx ?? 0, beat, events: [] });
      }
      groupsMap.get(key).events.push(ev);
    });

    const groups = Array.from(groupsMap.values()).sort((a, b) => {
      if (a.barIdx !== b.barIdx) return a.barIdx - b.barIdx;
      return a.beat - b.beat;
    });
    if (!groups.length) return;

    setIsPlaying(true);
    let t = 0;
    groups.forEach((group) => {
      const maxDur = group.events.reduce(
        (max, ev) =>
          Math.max(max, DURATION_SECONDS[ev.duration] || DURATION_SECONDS.quarter),
        0
      );
      setTimeout(() => {
        group.events.forEach((ev) => playNote(ev.pitch));
      }, t * 1000);
      setTimeout(() => {
        setSelectedBar(group.barIdx ?? 0);
        // highlight first note in the group
        setPlayingNoteId(group.events[0]?.id || null);
      }, t * 1000);
      setTimeout(() => setPlayingNoteId(null), (t + maxDur) * 1000);
      t += maxDur;
    });
    setTimeout(() => {
      setIsPlaying(false);
      setPlayingNoteId(null);
    }, t * 1000 + 100);
  };

  const handlePlayFromCurrent = () => {
    handlePlay(selectedBar);
  };

  // Hotkey handling: letter + number, and preview overlay
  useEffect(() => {
    const onKey = (e) => {
      // Skip if in practice mode (practice mode has its own handler)
      if (practiceMode) return;
      
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key;
      const upper = key.toUpperCase();

      // Cmd+Z (Mac) – undo
      if (e.metaKey && (key === 'z' || key === 'Z')) {
        e.preventDefault();
        handleUndo();
        return;
      }

      // Cmd+S (Mac) – save
      if (e.metaKey && (key === 's' || key === 'S')) {
        e.preventDefault();
        handleSave();
        return;
      }

       // Navigate bars: [ previous, ] next
       if (!e.metaKey && (key === '[' || key === ']')) {
         e.preventDefault();
         setSelectedBar((prev) => {
           if (key === '[') {
             return Math.max(0, prev - 1);
           }
           // key === ']'
           return Math.min(composition.length - 1, prev + 1);
         });
         return;
       }

      // Toggle layer (chord) mode - key "L"
      if (!e.metaKey && (key === 'l' || key === 'L')) {
        e.preventDefault();
        setLayerMode((prev) => {
          const next = !prev;
          // When turning off and we have buffered pitches, commit them as a chord
          if (!next && layerPitches.length) {
            addChordAtCurrentBeat(layerPitches);
            setLayerPitches([]);
          }
          return next;
        });
        return;
      }

      // Enter: advance insert cursor by current duration
      if (key === 'Enter') {
        e.preventDefault();
        const durBeats = DURATION_BEATS[noteDuration] || 0;
        if (durBeats <= 0) return;
        
        const currentBar = composition[selectedBar] || { treble: [], bass: [] };
        const currentBeat = insertBeat !== null && insertBeat !== undefined 
          ? insertBeat 
          : [...currentBar.treble, ...currentBar.bass].reduce(
              (sum, n) => sum + (DURATION_BEATS[n.duration] || 0),
              0
            ) % TIME_SIGNATURE.beatsPerBar;
        
        const nextBeat = currentBeat + durBeats;
        
        // If we'd go past the end of the bar, create a new bar
        if (nextBeat >= TIME_SIGNATURE.beatsPerBar) {
          handleAddBar();
          setInsertBeat(0);
        } else {
          setInsertBeat(nextBeat);
        }
        return;
      }

      // Duration hotkeys when not selecting an octave
      if (!heldLetter && ['1', '2', '4', '8'].includes(key)) {
        const map = {
          '1': 'whole',
          '2': 'half',
          '4': 'quarter',
          '8': 'eighth'
        };
        const next = map[key];
        if (next) {
          setNoteDuration(next);
          return;
        }
      }

      // Escape: cancel preview / overlay selection / accidental
      if (key === 'Escape') {
        setHeldLetter(null);
        setPendingOctave(null);
        setOverlaySelection([]);
        setAccidental(null);
        return;
      }

      // Note letters - check BEFORE accidental hotkeys to avoid conflicts
      // Handle both uppercase and lowercase note letters
      if (['A', 'B', 'C', 'D', 'E', 'F', 'G'].includes(upper)) {
        setHeldLetter(upper);
        setPendingOctave(null);
        setOverlaySelection([]);
        // Clear accidental when starting a new note (user can reactivate if needed)
        setAccidental(null);
        return;
      }

      // Sharp/Flat hotkeys - only when NOT typing a note (no heldLetter and no pending octave)
      // This prevents accidental activation when typing note letters
      if (!heldLetter && !pendingOctave) {
        if (key === '#' || key === '♯') {
          e.preventDefault();
          if (accidental !== 'sharp') {
            setAccidental('sharp');
          }
          return;
        }
        // For 'b', only trigger flat if it's NOT being used as a note letter
        // Since we already checked for note letters above, this should be safe
        // But to be extra safe, we'll only trigger on explicit flat symbol or Shift+b
        if (key === '♭' || (e.shiftKey && (key === 'b' || key === 'B'))) {
          e.preventDefault();
          if (accidental !== 'flat') {
            setAccidental('flat');
          }
          return;
        }
      }

      if (/[0-8]/.test(key) && heldLetter) {
        const basePitch = `${heldLetter}${key}`;
        const pitch = applyAccidental(basePitch);
        setPendingOctave(key);
        // Try with accidental first, fall back to natural if not found
        if (NOTE_MAP[pitch] || NOTE_MAP[basePitch]) {
          const finalPitch = NOTE_MAP[pitch] ? pitch : basePitch;
          if (layerMode) {
            setLayerPitches((prev) => [...prev, finalPitch]);
          } else {
            addNote(finalPitch);
          }
          setPitchInput(finalPitch);
        }
        // After placing, clear combo
        setTimeout(() => {
          setHeldLetter(null);
          setPendingOctave(null);
        }, 150);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [heldLetter, practiceMode]);

  // Practice mode keyboard handler
  useEffect(() => {
    if (!practiceMode) return;
    
    const onPracticeKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      
      const key = e.key.toLowerCase();
      if (KEYBOARD_TO_NOTE[key]) {
        e.preventDefault();
        handlePracticeKey(key);
      }
      
      // Escape to exit practice mode
      if (e.key === 'Escape') {
        setPracticeMode(false);
        setPracticeFeedback(null);
      }
    };
    
    window.addEventListener('keydown', onPracticeKey);
    return () => window.removeEventListener('keydown', onPracticeKey);
  }, [practiceMode, practiceIndex, practiceNotes.length]);

  const ActiveLetterOverlay = ({ clef }) => {
    if (!heldLetter) return null;
    const matches = Object.entries(NOTE_MAP)
      .filter(([name, def]) => def.clef === clef && name[0].toUpperCase() === heldLetter)
      .sort(([a], [b]) => FREQUENCIES[a] - FREQUENCIES[b]);

    if (!matches.length) return null;

    const toggleSelection = (name) => {
      setOverlaySelection((prev) =>
        prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
      );
    };

    return (
      <g>
        {matches.map(([name, def], idx) => {
          const x = 260 + idx * 18;
          const y = def.y;
          const octave = name.match(/(\d)/)?.[1] ?? '';
          const isSelected = overlaySelection.includes(name);
          return (
            <g
              key={name}
              onClick={() => toggleSelection(name)}
              style={{ cursor: 'pointer' }}
            >
              <ellipse
                cx={x}
                cy={y}
                rx="11"
                ry="7"
                transform={`rotate(-15 ${x} ${y})`}
                fill={isSelected ? 'rgba(239,68,68,0.15)' : 'none'}
                stroke="#ef4444"
                strokeWidth={isSelected ? 3 : 2}
              />
              <text
                x={x + 16}
                y={y + 4}
                fontSize="12"
                fontFamily="system-ui"
                fill="#ef4444"
              >
                {octave}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  const ComposerStaff = ({ bars, currentBar, insertBeat, onSelectBeat, keySig, practiceNoteId }) => {
    const BAR_WIDTH = 70;
    const START_X = 100; // Start after clef and time signature
    const NOTE_AREA_END = 395; // where final bar is drawn
    const NOTE_AREA_WIDTH = NOTE_AREA_END - START_X;

    // Detect chords in the current bar
    const detectChordsInBar = (bar) => {
      const chordMap = new Map(); // beat -> chord name
      const allNotes = [...(bar.treble || []), ...(bar.bass || [])];
      
      // Group notes by beat
      const notesByBeat = new Map();
      allNotes.forEach(note => {
        const beat = typeof note.beat === 'number' ? note.beat : 0;
        if (!notesByBeat.has(beat)) {
          notesByBeat.set(beat, []);
        }
        notesByBeat.get(beat).push(note.pitch);
      });
      
      // Detect chord at each beat
      notesByBeat.forEach((pitches, beat) => {
        if (pitches.length >= 2) {
          const chord = detectChord(pitches);
          if (chord) {
            chordMap.set(beat, chord);
          }
        }
      });
      
      return chordMap;
    };

    const renderStaffNotes = (clef, bar) => {
      const notes = clef === 'treble' ? bar.treble : bar.bass;
      const middleLineY = clef === 'treble' ? 100 : 240; // B4 for treble, D3 for bass
      
      return notes.map((n, idx) => {
        const def = NOTE_MAP[n.pitch];
        if (!def || def.clef !== clef) return null;
        const beatPos = typeof n.beat === 'number' ? n.beat : idx;
        const x =
          START_X +
          (beatPos / TIME_SIGNATURE.beatsPerBar) * NOTE_AREA_WIDTH;
        const y = def.y;
        const noteId = `${currentBar}-${beatPos}-${n.pitch}`;
        const isActive =
          (playingNoteId &&
          playingNoteId === `${clef === 'treble' ? 'T' : 'B'}-${currentBar}-${idx}`) ||
          (practiceNoteId && practiceNoteId === noteId);
        
        const duration = n.duration || 'quarter';
        const isFilled = duration === 'quarter' || duration === 'eighth';
        const hasStem = duration !== 'whole';
        const stemUp = y >= middleLineY; // Notes on/above middle line: stem down
        const stemLength = 35;
        const stemX = stemUp ? x + 11 : x - 11;
        const stemY1 = y;
        const stemY2 = stemUp ? y + stemLength : y - stemLength;
        
        // Check if accidental is needed
        const noteAccidental = getAccidentalFromPitch(n.pitch);
        const showAccidental = needsAccidental(n.pitch, keySig);
        let accidentalSymbol = '♮';
        if (noteAccidental === 'sharp') {
          accidentalSymbol = '♯';
        } else if (noteAccidental === 'flat') {
          accidentalSymbol = '♭';
        } else if (showAccidental) {
          // Natural sign needed because key signature modifies this note
          accidentalSymbol = '♮';
        }
        
        return (
          <g key={`${clef}-${idx}`}>
            {/* Accidental */}
            {showAccidental && (
              <text
                x={x - 20}
                y={y + 5}
                fontSize="18"
                fontFamily="serif"
                fill={isActive ? '#f59e0b' : '#1f2933'}
              >
                {accidentalSymbol}
              </text>
            )}
            
            {/* Note head */}
            <ellipse
              cx={x}
              cy={y}
              rx="11"
              ry="7"
              transform={`rotate(-15 ${x} ${y})`}
              fill={isFilled ? (isActive ? '#f59e0b' : '#1f2933') : 'none'}
              stroke={isActive ? '#f59e0b' : '#1f2933'}
              strokeWidth={isFilled ? 0 : 2}
            />
            
            {/* Stem */}
            {hasStem && (
              <line
                x1={stemX}
                y1={stemY1}
                x2={stemX}
                y2={stemY2}
                stroke={isActive ? '#f59e0b' : '#1f2933'}
                strokeWidth="2"
              />
            )}
            
            {/* Eighth note flag */}
            {duration === 'eighth' && (
              <path
                d={stemUp 
                  ? `M ${stemX} ${stemY2} Q ${stemX + 6} ${stemY2 - 4} ${stemX + 10} ${stemY2 - 10} Q ${stemX + 8} ${stemY2 - 8} ${stemX + 4} ${stemY2 - 6} Q ${stemX + 2} ${stemY2 - 4} ${stemX} ${stemY2 - 2} Z`
                  : `M ${stemX} ${stemY2} Q ${stemX - 6} ${stemY2 + 4} ${stemX - 10} ${stemY2 + 10} Q ${stemX - 8} ${stemY2 + 8} ${stemX - 4} ${stemY2 + 6} Q ${stemX - 2} ${stemY2 + 4} ${stemX} ${stemY2 + 2} Z`
                }
                fill={isActive ? '#f59e0b' : '#1f2933'}
              />
            )}
            
            {/* Ledger lines */}
            {(def.ledgerLines || []).map((ly, li) => (
              <line
                key={li}
                x1={x - 16}
                y1={ly}
                x2={x + 16}
                y2={ly}
                stroke="currentColor"
                strokeWidth="2"
              />
            ))}
          </g>
        );
      });
    };

    return (
      <div className="relative w-full max-w-3xl aspect-[1.4/1] bg-white rounded-3xl shadow-xl border border-[#e5e7eb] overflow-hidden mb-4">
        <svg viewBox="0 0 420 360" className="w-full h-full text-[#374151] opacity-90">
          {/* Brace */}
          <path d="M 20 120 Q 5 180 20 240" fill="none" stroke="currentColor" strokeWidth="3" />

          {/* Time signature */}
          <g>
            <text
              x="75"
              y="105"
              fontSize="26"
              fontFamily="serif"
              fill="currentColor"
            >
              {TIME_SIGNATURE.beatsPerBar}
            </text>
            <text
              x="75"
              y="132"
              fontSize="26"
              fontFamily="serif"
              fill="currentColor"
            >
              {TIME_SIGNATURE.beatUnit}
            </text>
          </g>

          {/* Treble staff */}
          {[60, 80, 100, 120, 140].map((y) => (
            <line key={`t-${y}`} x1="40" y1={y} x2="400" y2={y} stroke="currentColor" strokeWidth="1" />
          ))}
          <line x1="40" y1="60" x2="40" y2="140" stroke="currentColor" strokeWidth="3" />
          <text x="45" y={140} fontSize="90" fontFamily="serif" fill="currentColor">
            𝄞
          </text>

          {/* Key signature - Treble */}
          {(() => {
            const keyInfo = KEY_SIGNATURES[keySig] || KEY_SIGNATURES['C'];
            const sharpPositions = { 'F': 110, 'C': 90, 'G': 70, 'D': 50, 'A': 30, 'E': 10, 'B': -10 };
            const flatPositions = { 'B': 100, 'E': 80, 'A': 60, 'D': 40, 'G': 20, 'C': 0, 'F': -20 };
            let xOffset = 55;
            
            return (
              <g>
                {keyInfo.sharps.map((note, idx) => {
                  const y = sharpPositions[note] || 0;
                  return (
                    <text key={`sharp-${note}-${idx}`} x={xOffset + idx * 10} y={y + 6} fontSize="20" fontFamily="serif" fill="currentColor">
                      ♯
                    </text>
                  );
                })}
                {keyInfo.flats.map((note, idx) => {
                  const y = flatPositions[note] || 0;
                  return (
                    <text key={`flat-${note}-${idx}`} x={xOffset + idx * 10} y={y + 6} fontSize="20" fontFamily="serif" fill="currentColor">
                      ♭
                    </text>
                  );
                })}
              </g>
            );
          })()}

          {/* Bass staff */}
          {[200, 220, 240, 260, 280].map((y) => (
            <line key={`b-${y}`} x1="40" y1={y} x2="400" y2={y} stroke="currentColor" strokeWidth="1" />
          ))}
          <line x1="40" y1="200" x2="40" y2="280" stroke="currentColor" strokeWidth="3" />
          <text x="45" y={255} fontSize="70" fontFamily="serif" fill="currentColor">
            𝄢
          </text>

          {/* Key signature - Bass */}
          {(() => {
            const keyInfo = KEY_SIGNATURES[keySig] || KEY_SIGNATURES['C'];
            const sharpPositions = { 'F': 250, 'C': 230, 'G': 210, 'D': 190, 'A': 170, 'E': 150, 'B': 130 };
            const flatPositions = { 'B': 240, 'E': 220, 'A': 200, 'D': 180, 'G': 160, 'C': 140, 'F': 120 };
            let xOffset = 55;
            
            return (
              <g>
                {keyInfo.sharps.map((note, idx) => {
                  const y = sharpPositions[note] || 0;
                  return (
                    <text key={`bass-sharp-${note}-${idx}`} x={xOffset + idx * 10} y={y + 6} fontSize="20" fontFamily="serif" fill="currentColor">
                      ♯
                    </text>
                  );
                })}
                {keyInfo.flats.map((note, idx) => {
                  const y = flatPositions[note] || 0;
                  return (
                    <text key={`bass-flat-${note}-${idx}`} x={xOffset + idx * 10} y={y + 6} fontSize="20" fontFamily="serif" fill="currentColor">
                      ♭
                    </text>
                  );
                })}
              </g>
            );
          })()}

          {/* Beat/placement zones for current bar */}
          {typeof onSelectBeat === 'function' && (
            <g>
              {(() => {
                const step = DURATION_BEATS[noteDuration] || 1;
                const slots = Math.max(
                  1,
                  Math.round(TIME_SIGNATURE.beatsPerBar / step)
                );
                const zones = [];
                for (let i = 0; i < slots; i++) {
                  const startBeat = i * step;
                  const endBeat = Math.min(
                    TIME_SIGNATURE.beatsPerBar,
                    startBeat + step
                  );
                  const x1 =
                    START_X +
                    (startBeat / TIME_SIGNATURE.beatsPerBar) * NOTE_AREA_WIDTH;
                  const x2 =
                    START_X +
                    (endBeat / TIME_SIGNATURE.beatsPerBar) * NOTE_AREA_WIDTH;
                  zones.push({ startBeat, x1, width: x2 - x1 });
                }
                return zones.map((z, idx) => (
                  <rect
                    key={idx}
                    x={z.x1}
                    y={55}
                    width={z.width}
                    height={235}
                    fill={
                      insertBeat !== null &&
                      Math.abs(insertBeat - z.startBeat) < 1e-6
                        ? 'rgba(129,140,248,0.08)'
                        : 'transparent'
                    }
                    stroke="transparent"
                    onClick={() => onSelectBeat(z.startBeat)}
                    style={{ cursor: 'pointer' }}
                  />
                ));
              })()}
            </g>
          )}

          {/* Bars */}
          {bars.map((_, idx) => {
            const x = START_X + idx * BAR_WIDTH;
            return (
              <g key={idx}>
                <line x1={x} y1="60" x2={x} y2="140" stroke="currentColor" strokeWidth="1.5" />
                <line x1={x} y1="200" x2={x} y2="280" stroke="currentColor" strokeWidth="1.5" />
                {idx === currentBar && (
                  <rect
                    x={x - BAR_WIDTH + 2}
                    y="50"
                    width={BAR_WIDTH - 4}
                    height="240"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                )}
              </g>
            );
          })}

          {/* Final bar */}
          <line x1="395" y1="60" x2="395" y2="140" stroke="currentColor" strokeWidth="3" />
          <line x1="395" y1="200" x2="395" y2="280" stroke="currentColor" strokeWidth="3" />

          {/* Chord labels */}
          {(() => {
            const currentBarData = bars[currentBar] || { treble: [], bass: [] };
            const chords = detectChordsInBar(currentBarData);
            return Array.from(chords.entries()).map(([beat, chordName]) => {
              const x = START_X + (beat / TIME_SIGNATURE.beatsPerBar) * NOTE_AREA_WIDTH;
              return (
                <text
                  key={`chord-${beat}`}
                  x={x}
                  y="45"
                  fontSize="14"
                  fontFamily="system-ui, sans-serif"
                  fill="#6366f1"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {chordName}
                </text>
              );
            });
          })()}

          {/* Notes */}
          {renderStaffNotes('treble', bars[currentBar] || { treble: [], bass: [] })}
          {renderStaffNotes('bass', bars[currentBar] || { treble: [], bass: [] })}

          {/* Active-letter overlay */}
          <ActiveLetterOverlay clef="treble" />
          <ActiveLetterOverlay clef="bass" />
        </svg>
      </div>
    );
  };

  // Practice View Component (defined inside App to access ComposerStaff)
  const PracticeView = ({ composition, currentNote, feedback, score, progress, keySig, onExit }) => {
    const currentBar = currentNote ? currentNote.barIdx : 0;
    const noteLetter = currentNote ? currentNote.pitch.match(/^([A-G][#b]?)/)?.[1] : null;

    return (
      <main className="w-full max-w-5xl flex flex-col items-center mt-6">
        <div className="w-full bg-white rounded-3xl shadow-xl border border-[#e5e7eb] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
              <GraduationCap size={20} className="text-indigo-500" /> Practice Mode
            </h2>
            <button
              onClick={onExit}
              className="px-4 py-2 rounded-2xl text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 border border-[#e5e7eb]"
            >
              Exit Practice
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-200">
              <div className="text-xs text-indigo-600 font-semibold uppercase tracking-[0.2em] mb-1">
                Score
              </div>
              <div className="text-2xl font-bold text-indigo-700">
                {score.correct} / {score.total}
              </div>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
              <div className="text-xs text-emerald-600 font-semibold uppercase tracking-[0.2em] mb-1">
                Progress
              </div>
              <div className="text-2xl font-bold text-emerald-700">
                {Math.round(progress)}%
              </div>
            </div>
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
              <div className="text-xs text-amber-600 font-semibold uppercase tracking-[0.2em] mb-1">
                Current Note
              </div>
              <div className="text-2xl font-bold text-amber-700">
                {noteLetter || '—'}
              </div>
            </div>
          </div>

          {feedback && (
            <div className={`mb-4 p-4 rounded-2xl text-center font-bold text-lg ${
              feedback === 'correct' 
                ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300' 
                : 'bg-red-100 text-red-700 border-2 border-red-300'
            }`}>
              {feedback === 'correct' ? '✓ Correct!' : '✗ Wrong - Try Again'}
            </div>
          )}

          <div className="bg-gray-50 rounded-2xl p-4 border border-[#e5e7eb]">
            <div className="text-sm font-semibold text-gray-700 mb-2">Keyboard Mapping:</div>
            <div className="text-xs text-gray-600 space-y-1">
              <div><strong>White keys:</strong> A (C), S (D), D (E), F (F), G (G), H (A), J (B)</div>
              <div><strong>Black keys:</strong> W (C#), E (D#), T (F#), Y (G#), U (A#)</div>
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col items-center">
          <ComposerStaff
            bars={composition}
            currentBar={currentBar}
            insertBeat={null}
            onSelectBeat={() => {}}
            keySig={keySig || 'C'}
            practiceNoteId={currentNote?.id}
          />
        </div>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#111827] p-8 flex flex-col items-center">
      <header className="w-full max-w-4xl flex items-center justify-between mb-8 border-b border-[#e5e7eb] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-[#e5e7eb]">
            <Music size={28} className="text-indigo-500" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#111827]">Music Pen</h1>
            <p className="text-xs text-indigo-500 font-semibold uppercase tracking-[0.28em] flex items-center gap-2">
              <Keyboard size={12} /> Hold letter, tap number
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-[0.28em] bg-white px-3 py-1 rounded-full shadow-sm border border-[#e5e7eb]">
            {heldLetter ? (
              <span>
                Typed: <span className="text-amber-300">{heldLetter}</span>
                {pendingOctave && <span className="text-amber-400"> {pendingOctave}</span>}
              </span>
            ) : (
              <span>Press A–G, then 0–8</span>
            )}
          </div>
          <div className="text-sm text-gray-700 font-bold bg-white px-4 py-1.5 rounded-full shadow-sm border border-[#e5e7eb]">
            Bar {selectedBar + 1} / {composition.length}
          </div>
        </div>
      </header>

      {practiceMode ? (
        <PracticeView
          composition={composition}
          currentNote={practiceNotes[practiceIndex]}
          feedback={practiceFeedback}
          score={practiceScore}
          progress={practiceNotes.length > 0 ? ((practiceIndex + 1) / practiceNotes.length) * 100 : 0}
          keySig={keySignature}
          onExit={() => {
            setPracticeMode(false);
            setPracticeFeedback(null);
          }}
        />
      ) : (
        <main className="w-full max-w-5xl flex flex-col lg:flex-row gap-10 items-start mt-6">
          <div className="flex-1 flex flex-col items-center">
            <ComposerStaff
            bars={composition}
            currentBar={selectedBar}
            insertBeat={insertBeat}
            onSelectBeat={(beat) => setInsertBeat(beat)}
            keySig={keySignature}
          />

          <div className="flex items-center gap-3 mt-4 text-[10px] text-gray-500 font-semibold uppercase tracking-[0.25em]">
            <span>Bar</span>
            <div className="inline-flex rounded-full bg-white border border-[#e5e7eb] overflow-hidden shadow-sm">
              {composition.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedBar(idx)}
                  className={`px-3 py-1 text-xs font-semibold ${
                    idx === selectedBar
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                onClick={handleAddBar}
                className="px-3 py-1 text-xs font-semibold text-indigo-500 hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="w-full max-w-sm bg-white border border-[#e5e7eb] rounded-3xl p-6 shadow-xl">
          <h2 className="text-sm font-extrabold uppercase tracking-[0.3em] text-gray-700 mb-4 flex items-center gap-2">
            <Keyboard size={14} /> Note Entry
          </h2>

          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
                Key Signature
              </label>
              <select
                value={keySignature}
                onChange={(e) => setKeySignature(e.target.value)}
                className="bg-white border border-[#e5e7eb] rounded-2xl px-3 py-2 text-sm text-gray-800 shadow-inner"
              >
                <option value="C">C</option>
                <option value="G">G</option>
                <option value="D">D</option>
                <option value="A">A</option>
                <option value="E">E</option>
                <option value="B">B</option>
                <option value="F#">F#</option>
                <option value="C#">C#</option>
                <option value="F">F</option>
                <option value="Bb">Bb</option>
                <option value="Eb">Eb</option>
                <option value="Ab">Ab</option>
                <option value="Db">Db</option>
                <option value="Gb">Gb</option>
                <option value="Cb">Cb</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
                  Duration
                </label>
                <select
                  value={noteDuration}
                  onChange={(e) => setNoteDuration(e.target.value)}
                  className="bg-white border border-[#e5e7eb] rounded-2xl px-3 py-2 text-sm text-gray-800 shadow-inner"
                >
                  <option value="whole">Whole</option>
                  <option value="half">Half</option>
                  <option value="quarter">Quarter</option>
                  <option value="eighth">Eighth</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
                  Staff preference
                </label>
                <div className="inline-flex rounded-2xl bg-gray-50 border border-[#e5e7eb] overflow-hidden">
                  <button
                    onClick={() => setComposerClef('treble')}
                    className={`px-3 py-2 text-sm font-semibold transition-colors ${
                      composerClef === 'treble'
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    Treble
                  </button>
                  <button
                    onClick={() => setComposerClef('bass')}
                    className={`px-3 py-2 text-sm font-semibold transition-colors ${
                      composerClef === 'bass'
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    Bass
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
                Pitch (C4, F#3)
              </label>
              <input
                value={pitchInput}
                onChange={(e) => setPitchInput(e.target.value)}
                className="bg-white border border-[#e5e7eb] rounded-2xl px-3 py-2 text-sm text-gray-800 shadow-inner"
                spellCheck="false"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  // If already sharp, keep it on (don't toggle off)
                  // If flat is on, switch to sharp
                  // If nothing is on, turn sharp on
                  if (accidental !== 'sharp') {
                    setAccidental('sharp');
                  }
                }}
                className={`flex-1 py-2 rounded-2xl text-sm font-semibold transition-colors ${
                  accidental === 'sharp'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 border border-[#e5e7eb] hover:bg-gray-100'
                }`}
              >
                ♯ Sharp
              </button>
              <button
                type="button"
                onClick={() => {
                  // If already flat, keep it on (don't toggle off)
                  // If sharp is on, switch to flat
                  // If nothing is on, turn flat on
                  if (accidental !== 'flat') {
                    setAccidental('flat');
                  }
                }}
                className={`flex-1 py-2 rounded-2xl text-sm font-semibold transition-colors ${
                  accidental === 'flat'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 border border-[#e5e7eb] hover:bg-gray-100'
                }`}
              >
                ♭ Flat
              </button>
              {accidental && (
                <button
                  type="button"
                  onClick={() => setAccidental(null)}
                  className="px-3 py-2 rounded-2xl text-sm font-semibold transition-colors bg-gray-100 text-gray-600 border border-[#e5e7eb] hover:bg-gray-200 flex items-center justify-center"
                  title="Cancel accidental"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {accidental && (
              <div className="text-[10px] text-indigo-600 font-semibold uppercase tracking-[0.2em] text-center mt-1">
                {accidental === 'sharp' ? '♯' : '♭'} Active - Type note to place
              </div>
            )}

            <button
              onClick={handlePlaceFromInput}
              className="w-full mt-1 btn-primary"
            >
              Place Note
            </button>

            <button
              type="button"
              onClick={() => {
                setLayerMode((prev) => {
                  const next = !prev;
                  if (!next && layerPitches.length) {
                    addChordAtCurrentBeat(layerPitches);
                    setLayerPitches([]);
                  }
                  return next;
                });
              }}
              className={`w-full mt-2 text-xs uppercase tracking-[0.2em] btn-outline ${
                layerMode ? 'btn-primary' : ''
              }`}
            >
              Layer Mode (L){layerPitches.length ? ` • ${layerPitches.length}` : ''}
            </button>

            {overlaySelection.length > 0 && (
              <button
                onClick={handlePlaceSpread}
                className="w-full mt-2 btn-outline text-xs uppercase tracking-[0.2em]"
              >
                Place Spread ({overlaySelection.length})
              </button>
            )}

            <div className="mt-6 border-t border-[#e5e7eb] pt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handlePlay}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] btn-success"
                >
                  <Play size={14} /> Play
                </button>
                <button
                  onClick={handlePlayFromCurrent}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-success"
                >
                  <Play size={12} /> From Current
                </button>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-primary"
                >
                  <Save size={12} /> Save
                </button>
                <button
                  onClick={handleLoad}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-outline"
                >
                  <Download size={12} /> Load
                </button>
                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-outline"
                >
                  <FileText size={12} /> Export
                </button>
                <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-outline cursor-pointer">
                  <Upload size={12} /> Import
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={startPractice}
                  disabled={practiceMode}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] btn-success"
                >
                  <GraduationCap size={12} /> Practice
                </button>
                <button
                  onClick={handleDeleteLastNote}
                  className="text-[10px] uppercase tracking-[0.2em] btn-danger"
                >
                  Delete
                </button>
                <button
                  onClick={handleUndo}
                  className="text-[10px] uppercase tracking-[0.2em] btn-outline"
                >
                  Undo
                </button>
              </div>
              <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-[0.25em] text-right">
                {saveStatus === 'saved' ? (
                  <span className="text-emerald-600">Saved!</span>
                ) : saveStatus === 'loaded' ? (
                  <span className="text-indigo-600">Loaded!</span>
                ) : saveStatus === 'exported' ? (
                  <span className="text-blue-600">Exported!</span>
                ) : saveStatus === 'imported' ? (
                  <span className="text-purple-600">Imported!</span>
                ) : heldLetter ? (
                  `Preview: ${heldLetter}`
                ) : (
                  'Idle'
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      )}
    </div>
  );
}

