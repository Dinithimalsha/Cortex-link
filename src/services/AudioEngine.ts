import * as Tone from 'tone';
import { UIMode } from './AdaptiveLogic';

class AudioEngine {
    private synth: Tone.PolySynth | null = null;
    private isInitialized = false;
    private isMuted = false;
    private lastHealth = 100;

    /**
     * Initialize the audio engine. Must be called after user interaction.
     */
    async init() {
        if (this.isInitialized) return;

        await Tone.start();
        this.synth = new Tone.PolySynth(Tone.Synth, {
            envelope: {
                attack: 0.5,
                decay: 0.2,
                sustain: 0.5,
                release: 2,
            },
            volume: -10,
        }).toDestination();

        this.isInitialized = true;
        console.log('Audio Engine Initialized');
    }

    /**
     * Update sonification based on fleet health and UI mode.
     */
    updateSonification(fleetHealth: number, uiMode: UIMode) {
        if (!this.isInitialized || this.isMuted || !this.synth) return;

        // In CRITICAL mode, suppress all music (voice synthesis will handle alerts)
        if (uiMode === UIMode.CRITICAL) {
            this.synth.releaseAll();
            this.speakAlert(fleetHealth);
            return;
        }

        // Only update if health changed significantly
        if (Math.abs(fleetHealth - this.lastHealth) < 5) return;
        this.lastHealth = fleetHealth;

        // Determine chord based on health
        const chord = this.getChordForHealth(fleetHealth);

        // Play chord with shorter duration in FOCUSED mode
        const duration = uiMode === UIMode.FOCUSED ? '4n' : '2n';
        this.synth.triggerAttackRelease(chord, duration);
    }

    /**
     * Get a chord based on fleet health.
     * - Health > 80%: Major chord (consonant, pleasant)
     * - Health 50-80%: Minor chord (slightly tense)
     * - Health < 50%: Diminished chord (dissonant, urgent)
     */
    private getChordForHealth(health: number): string[] {
        if (health > 80) {
            // Major chord (C Major: C4, E4, G4)
            return ['C4', 'E4', 'G4'];
        } else if (health > 50) {
            // Minor chord (C Minor: C4, Eb4, G4)
            return ['C4', 'Eb4', 'G4'];
        } else {
            // Diminished chord (C Diminished: C4, Eb4, Gb4) - very dissonant
            return ['C4', 'Eb4', 'Gb4'];
        }
    }

    /**
     * Use Web Speech API to speak critical alerts.
     */
    private speakAlert(fleetHealth: number) {
        if ('speechSynthesis' in window) {
            const droneCount = Math.round((100 - fleetHealth) / 5); // Rough estimate
            const utterance = new SpeechSynthesisUtterance(
                `Critical: ${droneCount} drones offline`
            );
            utterance.rate = 1.2;
            utterance.pitch = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    }

    /**
     * Toggle mute state.
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted && this.synth) {
            this.synth.releaseAll();
        }
        return this.isMuted;
    }

    /**
     * Get current mute state.
     */
    getMuted() {
        return this.isMuted;
    }

    /**
     * Stop all audio and clean up.
     */
    dispose() {
        if (this.synth) {
            this.synth.dispose();
            this.synth = null;
        }
        this.isInitialized = false;
    }
}

export const audioEngine = new AudioEngine();
