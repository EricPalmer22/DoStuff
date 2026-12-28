import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { RoomLook } from '@shared/social';

import { roomStyle, skyFor, type RoomStyle } from '@/game/room-styles';

const HOUR_CHECK_MS = 5 * 60 * 1000;

interface RoomBackdropProps {
  look: RoomLook;
}

/** The drawn room behind the companion: wallpaper, a window showing the sky now, floor and rug. */
export function RoomBackdrop({ look }: RoomBackdropProps) {
  const hour = useHour();
  const sky = skyFor(hour);
  const floor = roomStyle(look.floor, 'floor');
  const rug = roomStyle(look.rug, 'rug');

  return (
    <View style={styles.backdrop}>
      <View style={[styles.wall, surface(roomStyle(look.wall, 'wall'))]}>
        <View style={[StyleSheet.absoluteFill, styles.wallShade]} />
        <View style={styles.window}>
          <View style={[styles.sky, { backgroundImage: sky.gradient }]}>
            {sky.night && <View style={[StyleSheet.absoluteFill, styles.stars]} />}
            <Text style={styles.skyEmoji}>{sky.emoji}</Text>
            <View style={styles.barVertical} />
            <View style={styles.barHorizontal} />
          </View>
          <View style={styles.sill} />
        </View>
        {!sky.night && <View style={[StyleSheet.absoluteFill, styles.sunlight]} />}
      </View>
      <View style={[styles.baseboard, { backgroundColor: floor.trim }]} />
      <View style={[styles.floor, surface(floor)]}>
        <View style={[StyleSheet.absoluteFill, styles.floorShade]} />
      </View>
      <View style={[styles.rug, surface(rug), { borderColor: rug.trim }]} />
      {sky.night && <View style={[StyleSheet.absoluteFill, styles.nightDim]} />}
    </View>
  );
}

/** The style's color and repeating pattern, for any view. */
export function surface(style: RoomStyle): ViewStyle {
  return {
    backgroundColor: style.color,
    ...(style.pattern && {
      backgroundImage: style.pattern.image,
      backgroundSize: style.pattern.size,
    }),
  };
}

function useHour(): number {
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const timer = setInterval(() => setHour(new Date().getHours()), HOUR_CHECK_MS);
    return () => clearInterval(timer);
  }, []);

  return hour;
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    borderRadius: 12,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  wall: {
    flex: 55,
  },
  wallShade: {
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.35), transparent 45%)',
  },
  window: {
    position: 'absolute',
    top: '14%',
    left: '9%',
    width: '30%',
  },
  sky: {
    aspectRatio: 0.85,
    borderWidth: 5,
    borderColor: '#1A1024',
    borderRadius: 6,
    overflow: 'hidden',
  },
  stars: {
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 8%, transparent 12%)',
    backgroundSize: '18px 18px',
  },
  skyEmoji: {
    position: 'absolute',
    top: 6,
    right: 6,
    fontSize: 18,
  },
  barVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 4,
    marginLeft: -2,
    backgroundColor: '#1A1024',
  },
  barHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 4,
    marginTop: -2,
    backgroundColor: '#1A1024',
  },
  sill: {
    height: 6,
    marginHorizontal: -6,
    borderRadius: 3,
    backgroundColor: '#1A1024',
  },
  sunlight: {
    backgroundImage: 'radial-gradient(circle at 24% 30%, rgba(255,236,190,0.22), transparent 55%)',
  },
  baseboard: {
    height: 8,
  },
  floor: {
    flex: 45,
  },
  floorShade: {
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.45), transparent 55%)',
  },
  rug: {
    position: 'absolute',
    bottom: '5%',
    alignSelf: 'center',
    width: '62%',
    height: '20%',
    borderRadius: 999,
    borderWidth: 4,
  },
  nightDim: {
    backgroundColor: 'rgba(8,4,24,0.22)',
  },
});
