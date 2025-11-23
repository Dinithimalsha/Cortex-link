/**
 * HapticManager: Game controller vibration feedback via WebHID API
 * Provides physical feedback for critical events
 */

export type HapticPattern = 'pulse' | 'double' | 'triple' | 'continuous' | 'alert';

export class HapticManager {
    private device: HIDDevice | null = null;
    private isSupported: boolean = false;

    constructor() {
        this.isSupported = 'hid' in navigator;
        if (!this.isSupported) {
            console.warn('[HapticManager] WebHID not supported in this browser');
        }
    }

    /**
     * Request access to game controller
     */
    async connect(): Promise<boolean> {
        if (!this.isSupported) {
            console.error('[HapticManager] WebHID not supported');
            return false;
        }

        try {
            // Request device (Xbox/PS controllers)
            const devices = await navigator.hid.requestDevice({
                filters: [
                    { vendorId: 0x045e, productId: 0x02ea }, // Xbox One Controller
                    { vendorId: 0x045e, productId: 0x02dd }, // Xbox One S Controller
                    { vendorId: 0x054c, productId: 0x09cc }, // PS4 Controller
                    { vendorId: 0x054c, productId: 0x0ce6 }, // PS5 Controller
                ],
            });

            if (devices.length === 0) {
                console.log('[HapticManager] No device selected');
                return false;
            }

            this.device = devices[0];
            await this.device.open();
            console.log('[HapticManager] Connected:', this.device.productName);
            return true;
        } catch (error) {
            console.error('[HapticManager] Connection failed:', error);
            return false;
        }
    }

    /**
     * Trigger vibration pattern
     */
    async vibrate(pattern: HapticPattern, intensity: number = 0.5): Promise<void> {
        if (!this.device) {
            console.warn('[HapticManager] No device connected');
            return;
        }

        try {
            switch (pattern) {
                case 'pulse':
                    await this.vibrateRaw(intensity * 255, 100);
                    break;
                case 'double':
                    await this.vibrateRaw(intensity * 255, 100);
                    await this.sleep(100);
                    await this.vibrateRaw(intensity * 255, 100);
                    break;
                case 'triple':
                    await this.vibrateRaw(intensity * 255, 80);
                    await this.sleep(80);
                    await this.vibrateRaw(intensity * 255, 80);
                    await this.sleep(80);
                    await this.vibrateRaw(intensity * 255, 80);
                    break;
                case 'continuous':
                    await this.vibrateRaw(intensity * 255, 1000);
                    break;
                case 'alert':
                    // Escalating pattern
                    await this.vibrateRaw(intensity * 128, 100);
                    await this.sleep(50);
                    await this.vibrateRaw(intensity * 192, 100);
                    await this.sleep(50);
                    await this.vibrateRaw(intensity * 255, 200);
                    break;
            }
        } catch (error) {
            console.error('[HapticManager] Vibration failed:', error);
        }
    }

    /**
     * Raw vibration command
     */
    private async vibrateRaw(intensity: number, durationMs: number): Promise<void> {
        if (!this.device) return;

        // Generic HID report for rumble (varies by controller)
        // This is a simplified example - real implementation needs controller-specific commands
        const report = new Uint8Array([0x05, intensity, intensity, 0x00]);

        try {
            await this.device.sendReport(0x00, report);
            await this.sleep(durationMs);
            // Stop vibration
            await this.device.sendReport(0x00, new Uint8Array([0x05, 0x00, 0x00, 0x00]));
        } catch (error) {
            // Silently fail - some controllers may not support this command
        }
    }

    /**
     * Disconnect from controller
     */
    async disconnect(): Promise<void> {
        if (this.device) {
            await this.device.close();
            this.device = null;
            console.log('[HapticManager] Disconnected');
        }
    }

    /**
     * Check if a device is connected
     */
    isConnected(): boolean {
        return this.device !== null && this.device.opened;
    }

    /**
     * Check if WebHID is supported
     */
    isHIDSupported(): boolean {
        return this.isSupported;
    }

    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export const hapticManager = new HapticManager();
