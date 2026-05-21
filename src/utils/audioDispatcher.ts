export interface AudioFrequencyData {
    bass: number;      // 0-1, low frequency intensity
    mid: number;       // 0-1, mid frequency intensity  
    high: number;      // 0-1, high frequency intensity
    average: number;   // 0-1, overall intensity
}

type AudioListener = (data: AudioFrequencyData) => void;

class AudioFrequencyDispatcher {
    private listeners = new Set<AudioListener>();

    /** Subscribe to frequency updates. Returns an unsubscribe function. */
    subscribe(listener: AudioListener): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    /** Broadcast the frequency data to all active subscribers. */
    emit(data: AudioFrequencyData): void {
        this.listeners.forEach(listener => {
            try {
                listener(data);
            } catch (err) {
                console.error('[AudioDispatcher] Listener error:', err);
            }
        });
    }
}

export const audioFrequencyDispatcher = new AudioFrequencyDispatcher();
