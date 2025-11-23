import { describe, it } from 'vitest';
import { GenerativeLogic } from './GenerativeLogic';
import fc from 'fast-check';

describe('GenerativeLogic', () => {
    describe('Visual Mappings', () => {
        it('should keep Tunnel Speed within safe bounds', () => {
            fc.assert(
                fc.property(fc.integer({ min: 0, max: 100 }), (stress) => {
                    const speed = GenerativeLogic.getTunnelSpeed(stress);
                    return speed >= 0.1 && speed <= 2.0;
                })
            );
        });

        it('should increase speed monotonically with stress', () => {
            fc.assert(
                fc.property(fc.integer({ min: 0, max: 99 }), (stress) => {
                    return GenerativeLogic.getTunnelSpeed(stress + 1) >= GenerativeLogic.getTunnelSpeed(stress);
                })
            );
        });

        it('should keep FOV within safe bounds', () => {
            fc.assert(
                fc.property(fc.integer({ min: 0, max: 100 }), (stress) => {
                    const fov = GenerativeLogic.getFOV(stress);
                    return fov >= 75 && fov <= 100;
                })
            );
        });
    });

    describe('Audio Mappings', () => {
        it('should keep BPM within safe bounds', () => {
            fc.assert(
                fc.property(fc.integer({ min: 0, max: 100 }), (stress) => {
                    const bpm = GenerativeLogic.getBPM(stress);
                    return bpm >= 60 && bpm <= 140;
                })
            );
        });

        it('should keep Note Probability within safe bounds', () => {
            fc.assert(
                fc.property(fc.integer({ min: 0, max: 100 }), (stress) => {
                    const prob = GenerativeLogic.getNoteProbability(stress);
                    return prob >= 0.2 && prob <= 0.9;
                })
            );
        });
    });
});
