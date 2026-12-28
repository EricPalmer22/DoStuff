import { DEFAULT_LOOK, ROOM_STYLES, roomStyle, skyFor } from './room-styles';

describe('room styles', () => {
  it('has unique ids and one free style per part', () => {
    expect(new Set(ROOM_STYLES.map((style) => style.id)).size).toBe(ROOM_STYLES.length);
    for (const id of Object.values(DEFAULT_LOOK)) {
      expect(ROOM_STYLES.find((style) => style.id === id)?.price).toBe(0);
    }
  });

  it('falls back to the default for an unknown or mismatched id', () => {
    expect(roomStyle('nope', 'wall').id).toBe(DEFAULT_LOOK.wall);
    expect(roomStyle('floor-oak', 'rug').id).toBe(DEFAULT_LOOK.rug);
    expect(roomStyle('wall-neon', 'wall').id).toBe('wall-neon');
  });

  it('shows night outside of 5am to 8pm', () => {
    expect(skyFor(23).night).toBe(true);
    expect(skyFor(3).night).toBe(true);
    expect(skyFor(12).night).toBe(false);
    expect(skyFor(19).night).toBe(false);
  });
});
