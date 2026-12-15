import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import Home from '../app/(tabs)/home';
import Bookings from '../app/(tabs)/bookings';
import Book from '../app/book/[id]';
import Chat from '../app/chat/[id]';
import Filters from '../app/filters';
import StayDetails from '../app/stay/[id]/index';
import { initialState, StoreProvider, useStore, type State } from '../lib/store';

const params: { current: Record<string, string> } = { current: {} };
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => params.current,
  usePathname: () => '/home',
  useFocusEffect: (cb: () => void) => require('react').useEffect(() => cb(), []),
}));
jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('expo-blur', () => ({ BlurView: require('react-native').View }));

let latest: ReturnType<typeof useStore> | null = null;
function Spy() {
  latest = useStore();
  return null;
}
const mount = (ui: React.ReactElement, initial?: State) =>
  render(
    <StoreProvider initial={initial ?? initialState()}>
      {ui}
      <Spy />
    </StoreProvider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  params.current = {};
});

describe('Home', () => {
  it('switches category, opens See all and a hotel, and toggles a heart', async () => {
    await mount(<Home />);
    expect(screen.getByText('Popular Hotels')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Flight' }));
    expect(screen.getByText('Popular Flights')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'See all' }));
    expect(router.push).toHaveBeenCalledWith('/explore/flight');

    await fireEvent.press(screen.getByRole('tab', { name: 'Hotel' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Palmera South Beach, Miami' }));
    expect(router.push).toHaveBeenCalledWith('/stay/palmera');

    const savedBefore = latest!.saved.includes('coral-bay');
    await fireEvent.press(screen.getAllByRole('button', { name: 'Save' })[0]);
    expect(latest!.saved.includes('coral-bay')).toBe(!savedBefore);
  });

  it('opens search, filters, location and notifications', async () => {
    await mount(<Home />);
    await fireEvent.press(screen.getByRole('search', { name: 'Search' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Change location' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Notifications, unread' }));
    expect((router.push as jest.Mock).mock.calls.map((c) => c[0])).toEqual(['/search', '/filters', '/location', '/notifications']);
  });
});

describe('Stay details', () => {
  it('books, opens the chat and the gallery', async () => {
    params.current = { id: 'palmera' };
    await mount(<StayDetails />);
    await fireEvent.press(screen.getByRole('button', { name: 'Book Now' }));
    expect(router.push).toHaveBeenCalledWith('/book/palmera');
    await fireEvent.press(screen.getByRole('button', { name: 'Message Palmera South Beach' }));
    expect(router.push).toHaveBeenCalledWith('/chat/t-palmera');
    expect(latest!.threads.some((t) => t.stayId === 'palmera')).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'View 4 photos' }));
    expect(router.push).toHaveBeenCalledWith('/stay/palmera/photos');
    await fireEvent.press(screen.getByRole('button', { name: 'Read more' }));
    expect(screen.getByRole('button', { name: 'Show less' })).toBeTruthy();
  });

  it('shows a fallback for an unknown id', async () => {
    params.current = { id: 'nope' };
    await mount(<StayDetails />);
    expect(screen.getByText('Stay not found')).toBeTruthy();
  });
});

describe('Booking', () => {
  it('confirms a stay with the default dates and lands on the confirmation', async () => {
    params.current = { id: 'palmera' };
    await mount(<Book />);
    jest.useFakeTimers();
    const before = latest!.bookings.length;
    await fireEvent.press(screen.getByRole('button', { name: /^Confirm · \$/ }));
    // The button holds a spinner while the payment "goes through".
    expect(latest!.bookings).toHaveLength(before);
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    jest.useRealTimers();
    expect(latest!.bookings).toHaveLength(before + 1);
    const b = latest!.bookings[0];
    expect(b).toMatchObject({ itemId: 'palmera', type: 'stay', guests: 2, option: 'Standard double', status: 'confirmed' });
    expect(router.replace).toHaveBeenCalledWith(`/booking/confirmed?id=${b.id}`);
  });

  it('books once even if Confirm is pressed twice while processing', async () => {
    params.current = { id: 'atrium' };
    await mount(<Book />);
    jest.useFakeTimers();
    const before = latest!.bookings.length;
    const button = screen.getByRole('button', { name: /^Confirm · \$/ });
    await fireEvent.press(button);
    await fireEvent.press(button);
    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    jest.useRealTimers();
    expect(latest!.bookings).toHaveLength(before + 1);
    expect(router.replace).toHaveBeenCalledTimes(1);
  });

  it('books a flight in business class', async () => {
    params.current = { id: 'f-dxb' };
    await mount(<Book />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Business/ }));
    jest.useFakeTimers();
    await fireEvent.press(screen.getByRole('button', { name: /^Confirm/ }));
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    jest.useRealTimers();
    expect(latest!.bookings[0]).toMatchObject({ itemId: 'f-dxb', type: 'flight', option: 'Business' });
    expect(latest!.bookings[0].end).toBeUndefined();
  });
});

describe('Bookings tab', () => {
  it('lists upcoming, past and cancelled trips', async () => {
    await mount(<Bookings />);
    expect(screen.getByText('Azure Cliff Hotel')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Past, 1' }));
    expect(screen.getByText('Coral Bay Retreat')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Cancelled, 0' }));
    expect(screen.getByText('No cancellations')).toBeTruthy();
  });
});

describe('Chat', () => {
  it('sends a message and receives the host reply', async () => {
    jest.useFakeTimers();
    params.current = { id: 't-azure-cliff' };
    await mount(<Chat />);
    await fireEvent.changeText(screen.getByLabelText('Message'), 'What time is check-in?');
    await fireEvent.press(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('What time is check-in?')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(1500);
    });
    expect(screen.getByText(/Check-in is from 14:00/)).toBeTruthy();
    expect(latest!.threads.find((t) => t.id === 't-azure-cliff')?.unread).toBe(0);
    jest.useRealTimers();
  });
});

describe('Filters', () => {
  it('narrows the result count and applies on Show', async () => {
    await mount(<Filters />);
    const before = screen.getByRole('button', { name: /^Show \d+ stays$/ }).props.accessibilityLabel;
    expect(before).toBe('Show 11 stays');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Up to $150' }));
    const narrowed = screen.getByRole('button', { name: /^Show \d+ stay/ });
    expect(narrowed.props.accessibilityLabel).toBe('Show 2 stays');
    await fireEvent.press(narrowed);
    expect(latest!.filters.maxPrice).toBe(150);
    expect(router.back).toHaveBeenCalled();
  });
});
