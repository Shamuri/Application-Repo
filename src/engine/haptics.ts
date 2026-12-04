/**
 * Mobile haptic feedback helper leveraging navigator.vibrate with localStorage toggle persistence.
 */

class HapticsEngine {
  private enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('emberhearth_haptics_enabled');
        if (saved !== null) {
          this.enabled = saved === 'true';
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('emberhearth_haptics_enabled', String(val));
      } catch {
        // Ignore storage errors
      }
    }
  }

  public trigger(pattern: number | number[]) {
    if (!this.enabled || typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore vibration permission or browser restrictions
      }
    }
  }

  public tap() {
    this.trigger(15);
  }

  public step() {
    this.trigger(12);
  }

  public hit() {
    this.trigger([25, 40, 35]);
  }

  public crit() {
    this.trigger([45, 30, 65, 30, 80]);
  }

  public spell() {
    this.trigger([30, 20, 50]);
  }

  public potion() {
    this.trigger([20, 50, 20]);
  }

  public levelUp() {
    this.trigger([60, 40, 60, 40, 120]);
  }
}

export const haptics = new HapticsEngine();
