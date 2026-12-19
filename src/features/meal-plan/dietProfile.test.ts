import { describe, expect, it } from 'vitest';
import dietProfile from '../../../data/diet-profile.json';
import dietProfileSchema from '../../../data/diet-profile.schema.json';
import type { DietProfile } from '../../data.generated';
import { dataSchema } from '../../test/dataSchema';

const validate = dataSchema.compile<DietProfile>(dietProfileSchema);

const validBaseProfile = {
  basics: { age: 40, sex: 'male', heightCm: 180, weightKg: 75 },
  goals: { primary: ['Longevidad'] },
  activity: { workday: 'Oficina', restDay: 'Domingo descanso' },
  training: {
    fasted: true,
    startTime: '07:30',
    sessions: [{ days: ['lunes'], type: 'Fuerza', durationMinutes: 30 }],
  },
  schedule: {
    wakeUp: '07:00',
    bedtime: '23:00',
    meals: { breakfast: '09:00', lunch: '13:00', afternoon: '16:00', dinner: '20:30' },
  },
  routine: {
    eatingLocation: 'En casa',
    batchCooking: true,
    hungerNotes: 'Hambre a las 19:00',
  },
  drinks: { habits: ['500 ml de agua'] },
} satisfies DietProfile;

describe('diet-profile.json', () => {
  it('matches the diet profile schema', () => {
    expect(validate(dietProfile), dataSchema.errorsText(validate.errors)).toBe(true);
  });

  it.each([
    validBaseProfile,
    {
      ...validBaseProfile,
      health: {
        allergies: ['Marisco'],
        supplements: ['Creatina'],
      },
    },
  ])('accepts valid profile %#', (data) => {
    expect(validate(data)).toBe(true);
  });

  it.each([
    {},
    { ...validBaseProfile, basics: { ...validBaseProfile.basics, age: 0 } },
    { ...validBaseProfile, basics: { ...validBaseProfile.basics, weightKg: -70 } },
    { ...validBaseProfile, basics: { ...validBaseProfile.basics, heightCm: '180' } },
    { ...validBaseProfile, goals: { primary: [] } },
    { ...validBaseProfile, goals: { primary: ['   '] } },
    { ...validBaseProfile, schedule: { ...validBaseProfile.schedule, wakeUp: '7:00' } },
    {
      ...validBaseProfile,
      training: {
        ...validBaseProfile.training,
        sessions: [{ days: ['lunes'], type: 'Fuerza', durationMinutes: 0 }],
      },
    },
    { ...validBaseProfile, extraField: true },
  ])('rejects invalid profile %#', (data) => {
    expect(validate(data)).toBe(false);
  });
});
