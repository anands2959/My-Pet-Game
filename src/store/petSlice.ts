import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PetState {
  hunger: number;
  clean: number;
  energy: number;
  level: number;
  coins: number;
  xp: number;
  isMuted: boolean;
  isReady: boolean;
}

const initialState: PetState = {
  hunger: 50,
  clean: 60,
  energy: 40,
  level: 1,
  coins: 0,
  xp: 0,
  isMuted: false,
  isReady: false,
};

export const petSlice = createSlice({
  name: 'pet',
  initialState,
  reducers: {
    setInitialState: (state, action: PayloadAction<Partial<PetState>>) => {
      return { ...state, ...action.payload, isReady: true };
    },
    updateStats: (
      state,
      action: PayloadAction<{ hunger?: number; clean?: number; energy?: number }>
    ) => {
      if (action.payload.hunger !== undefined) {
        state.hunger = Math.max(0, Math.min(100, action.payload.hunger));
      }
      if (action.payload.clean !== undefined) {
        state.clean = Math.max(0, Math.min(100, action.payload.clean));
      }
      if (action.payload.energy !== undefined) {
        state.energy = Math.max(0, Math.min(100, action.payload.energy));
      }
    },
    incrementStats: (
      state,
      action: PayloadAction<{ hunger?: number; clean?: number; energy?: number }>
    ) => {
      if (action.payload.hunger !== undefined) {
        state.hunger = Math.max(0, Math.min(100, state.hunger + action.payload.hunger));
      }
      if (action.payload.clean !== undefined) {
        state.clean = Math.max(0, Math.min(100, state.clean + action.payload.clean));
      }
      if (action.payload.energy !== undefined) {
        state.energy = Math.max(0, Math.min(100, state.energy + action.payload.energy));
      }
    },
    grantRewards: (state, action: PayloadAction<{ coins: number; xp: number }>) => {
      state.coins += action.payload.coins;
      let newXp = state.xp + action.payload.xp;
      
      while (newXp >= state.level * 20) {
        newXp -= state.level * 20;
        state.level += 1;
      }
      
      state.xp = newXp;
    },
    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
    },
    applyDecay: (state, action: PayloadAction<number>) => {
      const decayAmount = action.payload;
      state.hunger = Math.max(0, state.hunger - decayAmount);
      state.clean = Math.max(0, state.clean - decayAmount);
      state.energy = Math.max(0, state.energy - decayAmount);
    },
  },
});

export const { setInitialState, updateStats, incrementStats, grantRewards, toggleMute, applyDecay } = petSlice.actions;

export default petSlice.reducer;
