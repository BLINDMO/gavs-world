// Gav's World - Daily Wheel Rewards

export const WHEEL_SEGMENTS = [
  {
    id: 'coins_50',
    type: 'coins',
    value: 50,
    label: '50 Coins',
    color: '#B8C4D0',
    weight: 25,
    size: 1  // Relative size of segment
  },
  {
    id: 'coins_100',
    type: 'coins',
    value: 100,
    label: '100 Coins',
    color: '#FFD93D',
    weight: 20,
    size: 1
  },
  {
    id: 'coins_250',
    type: 'coins',
    value: 250,
    label: '250 Coins',
    color: '#FF9F43',
    weight: 10,
    size: 1
  },
  {
    id: 'mega_prize',
    type: 'mega',
    value: 2000,
    label: 'MEGA!',
    color: '#FFD700',
    weight: 1,
    size: 0.3,  // Skinny segment!
    isMega: true
  },
  {
    id: 'coins_500',
    type: 'coins',
    value: 500,
    label: '500 Coins',
    color: '#FF6B6B',
    weight: 5,
    size: 1
  },
  {
    id: 'pack_common',
    type: 'pack',
    value: 'common',
    label: 'Common Pack',
    color: '#6B7280',
    weight: 15,
    size: 1
  },
  {
    id: 'pack_rare',
    type: 'pack',
    value: 'rare',
    label: 'Rare Pack',
    color: '#60A5FA',
    weight: 8,
    size: 1
  },
  {
    id: 'pack_legendary',
    type: 'pack',
    value: 'legendary',
    label: 'Legendary Pack',
    color: '#FBBF24',
    weight: 2,
    size: 1
  },
  {
    id: 'dragon_xp_50',
    type: 'dragon_xp',
    value: 50,
    label: '50 Dragon XP',
    color: '#A78BFA',
    weight: 10,
    size: 1
  },
  {
    id: 'dragon_xp_100',
    type: 'dragon_xp',
    value: 100,
    label: '100 Dragon XP',
    color: '#8B5CF6',
    weight: 5,
    size: 1
  }
];

// Calculate the total size units for angle calculation
export const getTotalSize = () => WHEEL_SEGMENTS.reduce((sum, seg) => sum + (seg.size || 1), 0);

// Get the start angle for a segment (in degrees)
export const getSegmentStartAngle = (index) => {
  let angle = 0;
  const totalSize = getTotalSize();
  for (let i = 0; i < index; i++) {
    angle += ((WHEEL_SEGMENTS[i].size || 1) / totalSize) * 360;
  }
  return angle;
};

// Get the angle span for a segment (in degrees)
export const getSegmentAngle = (index) => {
  const totalSize = getTotalSize();
  return ((WHEEL_SEGMENTS[index].size || 1) / totalSize) * 360;
};

// Get a random reward based on weights
export const spinWheel = () => {
  const totalWeight = WHEEL_SEGMENTS.reduce((sum, seg) => sum + seg.weight, 0);
  let random = Math.random() * totalWeight;

  for (const segment of WHEEL_SEGMENTS) {
    random -= segment.weight;
    if (random <= 0) {
      return segment;
    }
  }

  return WHEEL_SEGMENTS[0];
};

// Check if player can spin (once per day)
export const canSpinToday = (lastSpinTimestamp) => {
  if (!lastSpinTimestamp) return true;

  const now = new Date();
  const lastSpin = new Date(lastSpinTimestamp);

  // Reset at midnight
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastSpinMidnight = new Date(lastSpin.getFullYear(), lastSpin.getMonth(), lastSpin.getDate());

  return todayMidnight > lastSpinMidnight;
};

// Get time until next spin
export const getTimeUntilNextSpin = (lastSpinTimestamp) => {
  if (!lastSpinTimestamp) return null;

  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const diff = tomorrow - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { hours, minutes };
};

export default WHEEL_SEGMENTS;
