import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SwipeToStart } from '../components/onboarding/SwipeToStart';

type Pan = { onBegin: () => void; onUpdate: (e: object) => void; onDeactivate: (e: object) => void };
let mockPan: Pan;

jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  usePanGesture: (config: Pan) => {
    mockPan = config;
    return config;
  },
}));
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (fn: () => void) => fn() }));

/** A 362pt track leaves the 62pt disc 300pt of travel. */
async function setup() {
  jest.useFakeTimers();
  const onComplete = jest.fn();
  await render(<SwipeToStart label="Swipe" onComplete={onComplete} />);
  await fireEvent(screen.getByLabelText('Swipe'), 'layout', { nativeEvent: { layout: { width: 362, height: 62 } } });
  await act(() => mockPan.onBegin());
  return onComplete;
}

afterEach(() => jest.useRealTimers());

it('completes the moment the disc reaches the end, finger still down', async () => {
  const onComplete = await setup();
  mockPan.onUpdate({ translationX: 290 });
  expect(onComplete).not.toHaveBeenCalled();
  mockPan.onUpdate({ translationX: 300 });
  expect(onComplete).toHaveBeenCalledTimes(1);
});

it('completes once, however long the finger stays at the end', async () => {
  const onComplete = await setup();
  mockPan.onUpdate({ translationX: 320 });
  mockPan.onUpdate({ translationX: 340 });
  mockPan.onDeactivate({ velocityX: 0 });
  expect(onComplete).toHaveBeenCalledTimes(1);
});

it('does not complete when released early', async () => {
  const onComplete = await setup();
  mockPan.onUpdate({ translationX: 100 });
  mockPan.onDeactivate({ velocityX: 0 });
  expect(onComplete).not.toHaveBeenCalled();
});
