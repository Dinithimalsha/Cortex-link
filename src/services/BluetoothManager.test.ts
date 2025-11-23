import { describe, it, expect } from 'vitest';
import { parseHeartRate } from './BluetoothManager';

describe('BluetoothManager Logic', () => {
    describe('parseHeartRate', () => {
        it('should parse 8-bit heart rate correctly', () => {
            // Flags: 0 (8-bit)
            // HR: 75
            const buffer = new Uint8Array([0, 75]).buffer;
            const dataView = new DataView(buffer);

            const result = parseHeartRate(dataView);
            expect(result.heartRate).toBe(75);
            expect(result.rrIntervals).toEqual([]);
        });

        it('should parse 16-bit heart rate correctly', () => {
            // Flags: 1 (16-bit)
            // HR: 300 (0x012C) -> Little Endian: 2C 01
            const buffer = new Uint8Array([1, 0x2C, 0x01]).buffer;
            const dataView = new DataView(buffer);

            const result = parseHeartRate(dataView);
            expect(result.heartRate).toBe(300);
            expect(result.rrIntervals).toEqual([]);
        });

        it('should parse RR intervals when present', () => {
            // Flags: 0x10 (RR present, 8-bit HR)
            // HR: 60
            // RR1: 1024 (1s) -> 00 04
            // RR2: 512 (0.5s) -> 00 02
            const buffer = new Uint8Array([0x10, 60, 0x00, 0x04, 0x00, 0x02]).buffer;
            const dataView = new DataView(buffer);

            const result = parseHeartRate(dataView);
            expect(result.heartRate).toBe(60);
            expect(result.rrIntervals).toEqual([1000, 500]);
        });
    });
});
