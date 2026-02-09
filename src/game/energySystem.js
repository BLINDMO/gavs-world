// Gav's World - Energy System

export const ENERGY_CONFIG = {
  startingEnergy: 1,
  maxEnergy: 10,
  energyPerTurn: 1 // Increases max by 1 each turn, then refills to max
};

export class EnergyManager {
  constructor(startingEnergy = ENERGY_CONFIG.startingEnergy) {
    this.current = startingEnergy;
    this.max = startingEnergy;
  }

  spend(amount) {
    if (amount > this.current) {
      return false;
    }
    this.current -= amount;
    return true;
  }

  canSpend(amount) {
    return this.current >= amount;
  }

  startNewTurn() {
    // Increase max energy (up to cap)
    if (this.max < ENERGY_CONFIG.maxEnergy) {
      this.max += ENERGY_CONFIG.energyPerTurn;
    }
    // Refill to max
    this.current = this.max;
    return this.current;
  }

  add(amount) {
    // Temporarily add energy (doesn't increase max)
    // Cap at ENERGY_CONFIG.maxEnergy to allow overflow beyond current max but not beyond game limit
    this.current = Math.min(this.current + amount, ENERGY_CONFIG.maxEnergy);
    return this.current;
  }

  getCurrent() {
    return this.current;
  }

  getMax() {
    return this.max;
  }

  getState() {
    return {
      current: this.current,
      max: this.max
    };
  }
}

export default EnergyManager;
