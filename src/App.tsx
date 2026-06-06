import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  BackHandler,
} from 'react-native';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, RootState } from './store';
import { setInitialState, incrementStats, grantRewards, toggleMute, applyDecay } from './store/petSlice';
import LinearGradient from 'react-native-linear-gradient';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();
import Sound from 'react-native-sound';
import { Volume2, VolumeX, Star, ArrowLeft } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withSpring,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { FeedScreen } from './feeding';
import { CleaningScreen } from './cleaning';
import { SleepScreen } from './sleep';

const { width, height } = Dimensions.get('window');

const HappyStars = () => {
  const floatY1 = useSharedValue(0);
  const floatY2 = useSharedValue(0);
  const floatY3 = useSharedValue(0);
  const floatY4 = useSharedValue(0);
  const floatY5 = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 500 });
    floatY1.value = withRepeat(withTiming(-20, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true);
    setTimeout(() => {
      floatY2.value = withRepeat(withTiming(-10, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 300);
    setTimeout(() => {
      floatY3.value = withRepeat(withTiming(-25, { duration: 1100, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 600);
    setTimeout(() => {
      floatY4.value = withRepeat(withTiming(-15, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 450);
    setTimeout(() => {
      floatY5.value = withRepeat(withTiming(-22, { duration: 1050, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 750);
  }, []);

  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity, pointerEvents: 'none', zIndex: 10 }}>
      {/* Top Left */}
      <Animated.View style={{ position: 'absolute', top: 20, left: 20, transform: [{ translateY: floatY1 }] }}>
        <Star size={30} color="#FFD700" fill="#FFD700" style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }} />
      </Animated.View>
      {/* Top Right */}
      <Animated.View style={{ position: 'absolute', top: -10, right: 40, transform: [{ translateY: floatY2 }] }}>
        <Star size={40} color="#FFD700" fill="#FFD700" style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }} />
      </Animated.View>
      {/* Middle Right */}
      <Animated.View style={{ position: 'absolute', top: 80, right: -10, transform: [{ translateY: floatY3 }] }}>
        <Star size={25} color="#FFD700" fill="#FFD700" style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }} />
      </Animated.View>
      {/* Bottom Left */}
      <Animated.View style={{ position: 'absolute', bottom: 40, left: 10, transform: [{ translateY: floatY4 }] }}>
        <Star size={35} color="#FFD700" fill="#FFD700" style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }} />
      </Animated.View>
      {/* Bottom Right */}
      <Animated.View style={{ position: 'absolute', bottom: 20, right: 20, transform: [{ translateY: floatY5 }] }}>
        <Star size={28} color="#FFD700" fill="#FFD700" style={{ shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }} />
      </Animated.View>
    </Animated.View>
  );
};

interface ProgressBarProps {
  label: string;
  value: number;
  colors: string[];
  icon?: React.ElementType;
  imageSource?: any;
  iconColor: string;
}

const ProgressBar = ({ label, value, colors, icon: Icon, imageSource, iconColor }: ProgressBarProps) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(value);
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value}%`,
    };
  });

  return (
    <View style={styles.progressWrapper3D}>
      {/* Rich bottom shadow edge */}
      <View style={[styles.progressEdge3D, { backgroundColor: iconColor + '80' }]} />

      <View style={styles.progressContainer3D}>
        {imageSource ? (
          <Image source={imageSource} style={{ width: 40, height: 40, resizeMode: 'contain', marginRight: 14, marginLeft: 6 }} />
        ) : Icon ? (
          <View style={[styles.progressIconBadge, { backgroundColor: iconColor + '20', borderColor: iconColor }]}>
            <Icon size={26} color={iconColor} />
          </View>
        ) : null}
        <View style={styles.progressInfo}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>{label}</Text>
            <Text style={styles.progressValue}>{value}%</Text>
          </View>
          <View style={[styles.progressBarBackground, { borderColor: iconColor + '40' }]}>
            <Animated.View style={[styles.progressBarFillContainer, animatedStyle]}>
              <LinearGradient colors={colors} style={styles.progressBarGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {/* Glossy top highlight */}
                <View style={styles.progressGloss} />

                {/* Subtle bottom shadow for the fill itself */}
                <View style={styles.progressInnerShadow} />
              </LinearGradient>
            </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
};

interface Badge3DProps {
  imageSource: any;
  text: string;
  edgeColor: string;
  gradient: string[];
}

const Badge3D = ({ imageSource, text, edgeColor, gradient }: Badge3DProps) => {
  return (
    <View style={styles.badgeWrapper3D}>
      <View style={[styles.badgeEdge3D, { backgroundColor: edgeColor }]} />
      <LinearGradient colors={gradient} style={styles.badgeTop3D} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
        <Image source={imageSource} style={{ width: 24, height: 24, resizeMode: 'contain' }} />
        <Text style={styles.headerBadgeText}>{text}</Text>
      </LinearGradient>
    </View>
  );
};

interface SpeakerButton3DProps {
  isMuted: boolean;
  onPress: () => void;
}

const SpeakerButton3D = ({ isMuted, onPress }: SpeakerButton3DProps) => {
  const translateY = useSharedValue(0);

  const handlePressIn = () => {
    translateY.value = withTiming(6, { duration: 50 });
  };
  const handlePressOut = () => {
    translateY.value = withSpring(0, { damping: 12, stiffness: 200 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.speakerWrapper3D}>
      <TouchableOpacity activeOpacity={1} onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress} style={styles.speakerTouchable}>
        <View style={styles.speakerEdge3D} />
        <Animated.View style={[styles.speakerTop3D, animatedStyle]}>
          <LinearGradient colors={['#A18CD1', '#8972BA']} style={styles.speakerGradient} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
            {isMuted ? <VolumeX size={24} color="#FFF" /> : <Volume2 size={24} color="#FFF" />}
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

export interface BackButton3DProps {
  onPress: () => void;
}

export const BackButton3D = ({ onPress }: BackButton3DProps) => {
  const translateY = useSharedValue(0);

  const handlePressIn = () => {
    translateY.value = withTiming(6, { duration: 50 });
  };
  const handlePressOut = () => {
    translateY.value = withSpring(0, { damping: 12, stiffness: 200 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={[styles.speakerWrapper3D, { margin: 20 }]}>
      <TouchableOpacity activeOpacity={1} onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress} style={styles.speakerTouchable}>
        <View style={styles.speakerEdge3D} />
        <Animated.View style={[styles.speakerTop3D, animatedStyle]}>
          <LinearGradient colors={['#A18CD1', '#8972BA']} style={styles.speakerGradient} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
            <ArrowLeft size={24} color="#FFF" />
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

interface ActionButtonProps {
  label: string;
  icon?: React.ElementType;
  imageSource?: any;
  colors: string[];
  edgeColor: string;
  onPress: () => void;
}

const ActionButton = ({ label, icon: Icon, imageSource, colors, edgeColor, onPress }: ActionButtonProps) => {
  const scale = useSharedValue(1);

  const translateY = useSharedValue(0);

  const handlePressIn = () => {
    translateY.value = withTiming(8, { duration: 50 }); // Push down completely to hide the 3D edge
  };
  const handlePressOut = () => {
    translateY.value = withSpring(0, { damping: 12, stiffness: 200 }); // Spring back up
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.actionButtonWrapper}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <View style={styles.buttonContainer3D}>
          {/* Bottom 3D Edge */}
          <View style={[styles.buttonEdge3D, { backgroundColor: edgeColor }]} />

          {/* Top Surface */}
          <Animated.View style={[styles.buttonTop3D, animatedStyle]}>
            <LinearGradient
              colors={colors}
              style={styles.buttonGradient3D}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            >
              <View style={styles.buttonInnerHighlight}>
                {imageSource ? (
                  <Image source={imageSource} style={[styles.buttonIconShadow, { width: 50, height: 50, resizeMode: 'contain' }]} />
                ) : Icon ? (
                  <Icon size={34} color="#FFF" style={styles.buttonIconShadow} />
                ) : null}
                <Text style={styles.actionButtonText}>{label}</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

function AppContent() {
  const dispatch = useDispatch();
  const { hunger: hungerValue, clean: cleanValue, energy: energyValue, level, coins, xp, isMuted, isReady } = useSelector((state: RootState) => state.pet);

  const petScale = useSharedValue(0);
  const [showFeedScreen, setShowFeedScreen] = useState(false);
  const [showCleanScreen, setShowCleanScreen] = useState(false);
  const [showSleepScreen, setShowSleepScreen] = useState(false);
  const [petIsSleeping, setPetIsSleeping] = useState(false);
  const [petIsBathing, setPetIsBathing] = useState(false);

  // Load state from MMKV when app starts
  useEffect(() => {
    const loadState = () => {
      try {
        const savedState = storage.getString('@pet_state');
        if (savedState) {
          const parsed = JSON.parse(savedState);
          const lastSavedTime = parsed.lastSavedTime || Date.now();

          // Calculate offline decay: -1 point per 5 minutes offline, max decay capped at 50 points
          const timeDiffMinutes = Math.floor((Date.now() - lastSavedTime) / 1000 / 60);
          const decayAmount = Math.min(50, Math.floor(timeDiffMinutes / 5));

          dispatch(setInitialState({
            hunger: Math.max(20, (parsed.hunger || 50) - decayAmount),
            clean: Math.max(20, (parsed.clean || 60) - decayAmount),
            energy: Math.max(20, (parsed.energy || 40) - decayAmount),
            level: parsed.level || 1,
            coins: parsed.coins || 0,
            xp: parsed.xp || 0,
            isMuted: parsed.isMuted || false,
          }));
        } else {
          dispatch(setInitialState({})); // just mark as ready
        }
      } catch (e) {
        console.error('Failed to load state', e);
        dispatch(setInitialState({})); // mark as ready on fail
      }
    };
    loadState();
  }, [dispatch]);



  // Save state whenever key values change
  useEffect(() => {
    if (!isReady) return;
    try {
      const stateToSave = {
        hunger: hungerValue,
        clean: cleanValue,
        energy: energyValue,
        level,
        coins,
        xp,
        isMuted,
        lastSavedTime: Date.now()
      };
      storage.set('@pet_state', JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Failed to save state', e);
    }
  }, [hungerValue, cleanValue, energyValue, level, coins, xp, isMuted, isReady]);

  // Online Decay Timer: -1 point every minute while app is open
  useEffect(() => {
    if (!isReady) return;
    const interval = setInterval(() => {
      dispatch(applyDecay(1));
    }, 60000); // 1 minute
    return () => clearInterval(interval);
  }, [isReady, dispatch]);

  const handleFeedAction = () => {
    dispatch(incrementStats({ hunger: 15 }));
    dispatch(grantRewards({ coins: 10, xp: 25 }));
  };
  const handleCleanAction = () => {
    dispatch(incrementStats({ clean: 20 }));
    dispatch(grantRewards({ coins: 10, xp: 25 }));
  };
  const handleSleepAction = () => {
    dispatch(grantRewards({ coins: 10, xp: 25 }));
  };

  // Hardware Back Button Handler
  useEffect(() => {
    const backAction = () => {
      if (showFeedScreen || showCleanScreen || showSleepScreen) {
        setShowFeedScreen(false);
        setShowCleanScreen(false);
        setShowSleepScreen(false);
        return true; // Prevent default app close
      }
      return false; // Let default app close happen
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [showFeedScreen, showCleanScreen, showSleepScreen]);

  const handleSleepTick = () => {
    dispatch(incrementStats({ energy: 1 }));
  };

  // Derive Mood dynamically
  const averageStat = (hungerValue + cleanValue + energyValue) / 3;
  let moodText = "DOING OKAY";
  let petImageSource = require('./assets/normal.png');

  if (averageStat > 75) {
    moodText = "FEELING GREAT!";
    petImageSource = require('./assets/happy.png');
  } else if (averageStat < 40) {
    moodText = "FEELING SAD";
    petImageSource = require('./assets/sad.png');
  }

  useEffect(() => {
    petScale.value = withSequence(
      withSpring(1, { damping: 10, stiffness: 80 }),
      withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, []);

  const animatedPetStyle = useAnimatedStyle(() => ({
    transform: [{ scale: petScale.value }],
  }));

  return (
    <LinearGradient
      colors={['#FFD1FF', '#BEE7FA', '#FFF0F5']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <BackgroundMusicManager 
        isMuted={isMuted} 
        hungerValue={hungerValue} 
        cleanValue={cleanValue} 
        energyValue={energyValue} 
        isSleeping={petIsSleeping}
        isBathing={petIsBathing}
      />
      <SafeAreaView style={styles.safeArea}>
        {/* Header Bar */}
        <View style={styles.header}>
          <Badge3D imageSource={require('./assets/star.png')} text={`Lvl ${level} (${xp}/${level * 20})`} edgeColor="#FFB300" gradient={['#FFF', '#F0F0F0']} />
          <Badge3D imageSource={require('./assets/dollar.png')} text={`${coins}`} edgeColor="#E67E22" gradient={['#FFF', '#F0F0F0']} />
          <SpeakerButton3D isMuted={isMuted} onPress={() => dispatch(toggleMute())} />
        </View>

        {/* Pet Display */}
        <View style={styles.petContainer}>
          <Animated.View style={[styles.petImageContainer, animatedPetStyle]}>
            <Image
              source={petImageSource}
              style={styles.petImage}
              resizeMode="contain"
            />
            {averageStat > 75 && <HappyStars />}
          </Animated.View>
          <Text style={styles.moodText}>{moodText}</Text>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <ProgressBar
            label="Hunger"
            value={hungerValue}
            colors={['#FF9A9E', '#FF4757']}
            iconColor="#FF4757"
            imageSource={require('./assets/cat-food.png')}
          />
          <ProgressBar
            label="Cleanliness"
            value={cleanValue}
            colors={['#84FAB0', '#0ABDE3']}
            iconColor="#0ABDE3"
            imageSource={require('./assets/bath.png')}
          />
          <ProgressBar
            label="Energy"
            value={energyValue}
            colors={['#FDCB6E', '#E1B12C']}
            iconColor="#E1B12C"
            imageSource={require('./assets/sleep-icon.png')}
          />
        </View>

        {/* Actions Section */}
        <View style={styles.actionsContainer}>
          <ActionButton
            label="Feed"
            imageSource={require('./assets/cat-food.png')}
            colors={['#FF6B6B', '#FF4757']}
            edgeColor="#c4162e"
            onPress={() => setShowFeedScreen(true)}
          />
          <ActionButton
            label="Clean"
            imageSource={require('./assets/bath.png')}
            colors={['#48DBFB', '#0ABDE3']}
            edgeColor="#057a96"
            onPress={() => setShowCleanScreen(true)}
          />
          <ActionButton
            label="Sleep"
            imageSource={require('./assets/sleep-icon.png')}
            colors={['#A18CD1', '#8972BA']}
            edgeColor="#5d4a82"
            onPress={() => setShowSleepScreen(true)}
          />
        </View>
      </SafeAreaView>

      {showFeedScreen && (
        <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill}>
          <FeedScreen onBack={() => setShowFeedScreen(false)} onFeed={handleFeedAction} />
        </Animated.View>
      )}
      {showCleanScreen && (
        <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill}>
          <CleaningScreen onBack={() => setShowCleanScreen(false)} onClean={handleCleanAction} onBathStateChange={setPetIsBathing} />
        </Animated.View>
      )}
      {showSleepScreen && (
        <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill}>
          <SleepScreen onBack={() => setShowSleepScreen(false)} onSleep={handleSleepAction} onSleepTick={handleSleepTick} onSleepStateChange={setPetIsSleeping} />
        </Animated.View>
      )}
    </LinearGradient>
  );
}

// Create a separate component for Music Manager so it doesn't mess with App's hooks order during fast refresh!
const BackgroundMusicManager = ({ 
  isMuted,
  hungerValue,
  cleanValue,
  energyValue,
  isSleeping,
  isBathing
}: { 
  isMuted: boolean;
  hungerValue?: number;
  cleanValue?: number;
  energyValue?: number;
  isSleeping?: boolean;
  isBathing?: boolean;
}) => {
  const bgMusicRef = useRef<Sound | null>(null);
  const successMusicRef = useRef<Sound | null>(null);
  const hit100 = useRef({ hunger: false, clean: false, energy: false });
  const restoreVolumeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSleepingRef = useRef(isSleeping);
  isSleepingRef.current = isSleeping;
  const isBathingRef = useRef(isBathing);
  isBathingRef.current = isBathing;

  useEffect(() => {
    // Get the actual URI string for Android compatibility
    const asset = Image.resolveAssetSource(require('./assets/music/bg.mp3'));
    const uri = asset ? asset.uri : '';

    const sound = new Sound(uri, '', (error) => {
      if (error) {
        console.log('failed to load sound', error);
        return;
      }

      sound.setNumberOfLoops(-1);
      sound.setVolume(0.3);

      if (!isMuted) {
        sound.play();
      }
    });

    bgMusicRef.current = sound;

    // Success Music Init
    const sAsset = Image.resolveAssetSource(require('./assets/music/sucess.mp3'));
    const sUri = sAsset ? sAsset.uri : '';
    const sSound = new Sound(sUri, '', (error) => {
      if (!error) {
        sSound.setVolume(1.0);
      }
    });
    successMusicRef.current = sSound;

    return () => {
      sound.release();
      sSound.release();
      if (restoreVolumeTimeout.current) clearTimeout(restoreVolumeTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (bgMusicRef.current && bgMusicRef.current.isLoaded()) {
      if (isMuted) {
        bgMusicRef.current.pause();
      } else {
        bgMusicRef.current.play();
      }
    }
  }, [isMuted]);

  useEffect(() => {
    if (hungerValue === undefined || cleanValue === undefined || energyValue === undefined) return;

    let justHit100 = false;
    
    if (hungerValue >= 100 && !hit100.current.hunger) {
      hit100.current.hunger = true;
      justHit100 = true;
    } else if (hungerValue < 100) {
      hit100.current.hunger = false;
    }

    if (cleanValue >= 100 && !hit100.current.clean) {
      hit100.current.clean = true;
      justHit100 = true;
    } else if (cleanValue < 100) {
      hit100.current.clean = false;
    }

    if (energyValue >= 100 && !hit100.current.energy) {
      hit100.current.energy = true;
      justHit100 = true;
    } else if (energyValue < 100) {
      hit100.current.energy = false;
    }

    if (justHit100 && !isMuted && successMusicRef.current && successMusicRef.current.isLoaded()) {
      // Play success sound
      successMusicRef.current.stop(() => {
        successMusicRef.current?.play();
      });
      
      // Duck background volume
      if (bgMusicRef.current && bgMusicRef.current.isLoaded()) {
        bgMusicRef.current.setVolume(0.05); // very low
      }

      if (restoreVolumeTimeout.current) clearTimeout(restoreVolumeTimeout.current);
      restoreVolumeTimeout.current = setTimeout(() => {
        restoreVolumeTimeout.current = null;
        if (bgMusicRef.current && bgMusicRef.current.isLoaded()) {
          if (!isSleepingRef.current && !isBathingRef.current) {
            bgMusicRef.current.setVolume(0.3); // back to normal
          }
        }
      }, 3000); // 3 seconds ducking
    }

  }, [hungerValue, cleanValue, energyValue, isMuted]);

  useEffect(() => {
    if (bgMusicRef.current && bgMusicRef.current.isLoaded()) {
      if (isSleeping || isBathing) {
        bgMusicRef.current.setVolume(0.05);
      } else {
        if (!restoreVolumeTimeout.current) {
          bgMusicRef.current.setVolume(0.3);
        }
      }
    }
  }, [isSleeping, isBathing]);

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 15,
  },
  badgeWrapper3D: {
    position: 'relative',
    height: 44,
    minWidth: 90,
  },
  badgeEdge3D: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    bottom: -6,
    borderRadius: 22,
  },
  badgeTop3D: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#FFFFFF99',
  },
  headerBadgeText: {
    marginLeft: 6,
    fontWeight: '900',
    color: '#4B0082',
    fontSize: 16,
    textShadowColor: 'rgba(255,255,255,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  speakerWrapper3D: {
    width: 46,
    height: 46,
  },
  speakerTouchable: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  speakerEdge3D: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    bottom: -6,
    backgroundColor: '#5d4a82',
    borderRadius: 14,
  },
  speakerTop3D: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
  },
  speakerGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF99',
  },
  petContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petImageContainer: {
    width: width * 0.7,
    height: width * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petImage: {
    width: '100%',
    height: '100%',
  },
  moodText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    backgroundColor: 'rgba(45, 52, 54, 0.7)',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 15,
    overflow: 'hidden',
    letterSpacing: 2,
    borderWidth: 2,
    borderColor: '#FFFFFF99',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressWrapper3D: {
    position: 'relative',
    marginBottom: 20,
    height: 60,
  },
  progressEdge3D: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    bottom: -6,
    borderRadius: 30,
  },
  progressContainer3D: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 6,
    paddingRight: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  progressIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  progressInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    alignItems: 'flex-end',
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2D3436',
    letterSpacing: 0.5,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#636E72',
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#F1F4F8',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
    position: 'relative',
  },
  progressBarFillContainer: {
    height: '100%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressBarGradient: {
    flex: 1,
    position: 'relative',
  },
  progressGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  progressInnerShadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingBottom: 40,
    paddingHorizontal: 15,
  },
  actionButtonWrapper: {
    width: (width - 70) / 3,
  },
  buttonContainer3D: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
    marginTop: 10,
  },
  buttonEdge3D: {
    position: 'absolute',
    top: 8, // Thicker 3D base
    left: 0,
    right: 0,
    bottom: -8,
    borderRadius: 28,
  },
  buttonTop3D: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 28,
  },
  buttonGradient3D: {
    flex: 1,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#FFFFFF99',
    overflow: 'hidden',
  },
  buttonInnerHighlight: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.6)', // Glossy top highlight
    borderRadius: 26, // Slightly smaller to fit inside
  },
  buttonIconShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
  },
  actionButtonText: {
    color: '#FFF',
    fontWeight: '900',
    marginTop: 6,
    fontSize: 16,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2,
    letterSpacing: 0.5,
  }
});

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
