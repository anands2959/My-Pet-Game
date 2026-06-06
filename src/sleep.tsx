import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Dimensions
} from 'react-native';
import Sound from 'react-native-sound';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import { Heart } from 'lucide-react-native';
import { BackButton3D } from './App';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  withRepeat,
  withSpring,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');


const ZzzAnimation = () => {
  const floatY1 = useSharedValue(0);
  const floatY2 = useSharedValue(0);
  const floatY3 = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 500 });
    floatY1.value = withRepeat(withTiming(-30, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true);
    setTimeout(() => {
      floatY2.value = withRepeat(withTiming(-40, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 300);
    setTimeout(() => {
      floatY3.value = withRepeat(withTiming(-50, { duration: 1500, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 600);
  }, []);

  return (
    <Animated.View style={[styles.zzzContainer, { opacity }]}>
      <Animated.Text style={[styles.zzzText, { fontSize: 24, transform: [{ translateY: floatY1 }] }]}>Z</Animated.Text>
      <Animated.Text style={[styles.zzzText, { fontSize: 32, transform: [{ translateY: floatY2 }] }]}>z</Animated.Text>
      <Animated.Text style={[styles.zzzText, { fontSize: 40, transform: [{ translateY: floatY3 }] }]}>z</Animated.Text>
    </Animated.View>
  );
};

const SingleHeart = ({ delay, angle, distance, size, color, speed }: any) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      progress.value = withRepeat(
        withTiming(1, { duration: speed, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const radian = (angle * Math.PI) / 180;
    const tx = progress.value * distance * Math.cos(radian);
    const ty = progress.value * distance * Math.sin(radian);

    let currentOpacity = 0;
    if (progress.value < 0.1) {
      currentOpacity = progress.value / 0.1;
    } else {
      currentOpacity = 1 - ((progress.value - 0.1) / 0.9);
    }

    return {
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scale: 1 - (progress.value * 0.3) }
      ],
      opacity: currentOpacity
    };
  });

  return (
    <Animated.View style={[{ position: 'absolute', top: '40%', left: '50%', marginLeft: -(size / 2) - 65, marginTop: -(size / 2) }, animatedStyle]}>
      <Heart size={size} color={color} fill={color} style={{ shadowColor: color, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 10 }} />
    </Animated.View>
  );
};

const FloatingHearts = () => {
  const hearts = [
    { id: 1, delay: 0, angle: 0, distance: 200, size: 40, color: '#FF4757', speed: 1500 },
    { id: 2, delay: 200, angle: 45, distance: 250, size: 30, color: '#FF6B81', speed: 1200 },
    { id: 3, delay: 400, angle: 90, distance: 180, size: 50, color: '#FF4757', speed: 1800 },
    { id: 4, delay: 100, angle: 135, distance: 220, size: 35, color: '#FF6B81', speed: 1400 },
    { id: 5, delay: 500, angle: 180, distance: 260, size: 45, color: '#FF4757', speed: 1600 },
    { id: 6, delay: 300, angle: 225, distance: 190, size: 28, color: '#FF6B81', speed: 1100 },
    { id: 7, delay: 600, angle: 270, distance: 230, size: 32, color: '#FF4757', speed: 1300 },
    { id: 8, delay: 150, angle: 315, distance: 210, size: 48, color: '#FF6B81', speed: 1700 },
    { id: 9, delay: 700, angle: 20, distance: 240, size: 38, color: '#FF4757', speed: 1500 },
    { id: 10, delay: 900, angle: 70, distance: 170, size: 25, color: '#FF6B81', speed: 1000 },
    { id: 11, delay: 800, angle: 110, distance: 280, size: 42, color: '#FF4757', speed: 1600 },
    { id: 12, delay: 1100, angle: 160, distance: 200, size: 36, color: '#FF6B81', speed: 1400 },
    { id: 13, delay: 1000, angle: 200, distance: 250, size: 34, color: '#FF4757', speed: 1300 },
    { id: 14, delay: 1300, angle: 250, distance: 220, size: 55, color: '#FF6B81', speed: 1900 },
    { id: 15, delay: 1200, angle: 290, distance: 190, size: 30, color: '#FF4757', speed: 1200 },
    { id: 16, delay: 1400, angle: 340, distance: 260, size: 40, color: '#FF6B81', speed: 1500 },
  ];

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: -1 }}>
      {hearts.map((h) => (
        <SingleHeart key={h.id} {...h} />
      ))}
    </View>
  );
};
export interface SleepScreenProps {
  onBack: () => void;
  onSleep: () => void;
  onSleepTick?: () => void;
  onSleepStateChange?: (sleeping: boolean) => void;
}

export const SleepScreen = ({ onBack, onSleep, onSleepTick, onSleepStateChange }: SleepScreenProps) => {
  const energyValue = useSelector((state: RootState) => state.pet.energy);
  const petScale = useSharedValue(1);
  const petTranslateY = useSharedValue(0);
  const [isSleeping, setIsSleeping] = useState(false);
  const isSleepingRef = useRef(isSleeping);
  isSleepingRef.current = isSleeping;
  const sleepStartTime = useRef<number>(0);
  const sleepMusicRef = useRef<Sound | null>(null);

  useEffect(() => {
    // Setup Sleep sound
    const asset = Image.resolveAssetSource(require('./assets/music/sleep.mp3'));
    const uri = asset ? asset.uri : '';

    const sound = new Sound(uri, '', (error) => {
      if (error) {
        console.log('failed to load sleep sound', error);
        return;
      }
      sound.setNumberOfLoops(-1); // Loop forever
      sound.setVolume(1.0); // Full volume
    });

    sleepMusicRef.current = sound;

    return () => {
      sound.release();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (onSleepStateChange) onSleepStateChange(false);
    };
  }, [onSleepStateChange]);

  useEffect(() => {
    if (sleepMusicRef.current && sleepMusicRef.current.isLoaded()) {
      if (isSleeping) {
        sleepMusicRef.current.play();
      } else {
        sleepMusicRef.current.pause();
        sleepMusicRef.current.setCurrentTime(0);
      }
    }
  }, [isSleeping]);

  // Opacity of the darkness overlay
  const darkness = useSharedValue(0);

  const wakeUp = () => {
    setIsSleeping(false);
    if (onSleepStateChange) onSleepStateChange(false);
    darkness.value = withTiming(0, { duration: 400 });
    petScale.value = withSpring(1);
    petTranslateY.value = withSpring(0);
  };

  const toggleLamp = () => {
    if (!isSleeping) {
      sleepStartTime.current = Date.now();
      // Turn off light, go to sleep
      setIsSleeping(true);
      if (onSleepStateChange) onSleepStateChange(true);
      darkness.value = withTiming(0.7, { duration: 800 });
      petScale.value = withTiming(1.1, { duration: 800 });
      petTranslateY.value = withTiming(20, { duration: 800 });
      onSleep(); // Grant rewards initially
    } else {
      // Turn on light, wake up
      wakeUp();
    }
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isSleeping) {
      interval = setInterval(() => {
        if (onSleepTick) {
          onSleepTick();
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSleeping, onSleepTick]);

  useEffect(() => {
    if (isSleeping && energyValue >= 100) {
      // Calculate how long it has been sleeping
      const timeSlept = Date.now() - sleepStartTime.current;
      // Ensure it sleeps for at least 3000ms (3 seconds)
      const delay = Math.max(0, 3000 - timeSlept);
      
      const timer = setTimeout(() => {
        if (isSleepingRef.current) {
          wakeUp();
        }
      }, delay);
      
      return () => clearTimeout(timer);
    }
  }, [energyValue, isSleeping]);

  const animatedPetStyle = useAnimatedStyle(() => ({
    transform: [{ scale: petScale.value }, { translateY: petTranslateY.value }]
  }));

  const animatedDarknessStyle = useAnimatedStyle(() => ({
    opacity: darkness.value,
  }));

  let petImageSource = require('./assets/normal.png');
  if (isSleeping) {
    petImageSource = require('./assets/sleep.png');
  } else if (energyValue >= 90) {
    petImageSource = require('./assets/happy.png');
  } else if (energyValue < 60) {
    petImageSource = require('./assets/sad.png');
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={require('./assets/bedroom_bg.png')}
        style={{ position: 'absolute', width: width * 1.3, height: '100%', left: -width * 0.3 }}
        resizeMode="cover"
      />

      {/* The Darkness Overlay when lights go out */}
      <Animated.View style={[styles.darknessOverlay, animatedDarknessStyle]} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 20, paddingTop: 15, zIndex: 10 }}>
          <BackButton3D onPress={onBack} />

          <View style={styles.miniProgressContainer}>
            <Image source={require('./assets/sleep-icon.png')} style={{ width: 25, height: 25, marginRight: 8 }} resizeMode="contain" />
            <View style={styles.miniProgressBarBg}>
              <Animated.View style={[styles.miniProgressBarFill, { width: `${energyValue}%` }]} />
            </View>
            <Text style={styles.miniProgressText}>{energyValue}%</Text>
          </View>
        </View>

        {energyValue >= 100 && !isSleeping && <FloatingHearts />}

        <View style={[styles.sleepPetContainer, { zIndex: 10 }]}>
          <Animated.View style={[animatedPetStyle, { position: 'relative' }]}>
            <Image source={petImageSource} style={styles.sleepPetImage} resizeMode="contain" />
            {isSleeping && <ZzzAnimation />}
          </Animated.View>
        </View>

        {/* Interactive Lamp on a nightstand */}
        <View style={styles.nightstandArea}>
          <TouchableOpacity activeOpacity={0.8} onPress={toggleLamp} style={styles.lampTouchable}>
            <Image
              source={isSleeping ? require('./assets/lamp-off.png') : require('./assets/lamp-on.png')}
              style={[styles.lampImage, isSleeping && { opacity: 0.4 }]}
              resizeMode="contain"
            />
            {!isSleeping && <View style={styles.lampGlow} />}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  sleepScreen: {
    flex: 1,
  },
  darknessOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000814',
    zIndex: 1,
  },
  miniProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFF',
    zIndex: 2, // Stay above darkness
  },
  miniProgressBarBg: {
    width: 100,
    height: 10,
    backgroundColor: '#EAEFF2',
    borderRadius: 5,
    overflow: 'hidden',
    marginRight: 8,
  },
  miniProgressBarFill: {
    height: '100%',
    backgroundColor: '#FDCB6E',
    borderRadius: 5,
  },
  miniProgressText: {
    fontWeight: '900',
    color: '#2D3436',
    fontSize: 14,
  },
  sleepPetContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 120,
    marginTop: 60, // Shifts the character lower
    zIndex: 2,
  },
  sleepPetImage: {
    width: 160,
    height: 160,
  },
  zzzContainer: {
    position: 'absolute',
    top: -50,
    right: -20,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  zzzText: {
    color: '#FFF',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    marginHorizontal: 2,
  },
  nightstandArea: {
    height: 250,
    width: '100%',
    alignItems: 'flex-end',
    paddingRight: 40,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    zIndex: 2,
  },
  lampTouchable: {
    width: 110,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -460 }], // Visually moves the lamp up without affecting character
  },
  lampImage: {
    width: '100%',
    height: '100%',
    zIndex: 2,
  },
  lampGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFD700',
    opacity: 0.3,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 50,
    zIndex: 1,
    top: 20,
  }
});
