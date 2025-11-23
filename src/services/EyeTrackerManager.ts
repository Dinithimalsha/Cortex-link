import webgazer from 'webgazer';
import { useHumanStore } from '../store/useHumanStore';

class EyeTrackerManager {
    private isInitialized = false;

    async init() {
        if (this.isInitialized) return;

        // Initialize WebGazer
        await webgazer.setRegression('ridge')
            .setGazeListener((data: any) => {
                if (data) {
                    useHumanStore.getState().setGaze(data.x, data.y);
                }
            })
            .saveDataAcrossSessions(true)
            .begin();

        // Hide the default video preview and gaze dot (we will build our own debug view)
        webgazer.showVideoPreview(false)
            .showPredictionPoints(false)
            .applyKalmanFilter(true);

        this.isInitialized = true;
        console.log('Eye Tracker Initialized');
    }

    pause() {
        webgazer.pause();
    }

    resume() {
        webgazer.resume();
    }

    stop() {
        webgazer.end();
        this.isInitialized = false;
    }
}

export const eyeTrackerManager = new EyeTrackerManager();
