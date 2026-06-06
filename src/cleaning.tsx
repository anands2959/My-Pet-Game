import React, { useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  PanResponder,
  Animated as RNAnimated,
  Dimensions,
  ImageBackground,
  ImageSourcePropType,
  Image,
  SafeAreaView,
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
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface DraggableItemProps {
  image: ImageSourcePropType;
  initialX: number;
  initialY: number;
  onDropOnPet: () => void;
  onDragOverPet?: (isOver: boolean) => void;
  size?: number;
}

const DraggableItem = ({ image, initialX, initialY, onDropOnPet, onDragOverPet, size = 80 }: DraggableItemProps) => {
  const pan = useRef(new RNAnimated.ValueXY()).current;
  const scale = useRef(new RNAnimated.Value(1)).current;
  const lastPos = useRef({ x: 0, y: 0 });
  const totalRub = useRef(0);
  const isRubbingTriggered = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
        pan.setValue({ x: 0, y: 0 });
        lastPos.current = { x: 0, y: 0 };
        totalRub.current = 0;
        isRubbingTriggered.current = false;
        RNAnimated.spring(scale, { toValue: 1.2, useNativeDriver: false }).start();
      },
      onPanResponderMove: (e, gesture) => {
        pan.setValue({ x: gesture.dx, y: gesture.dy });
        if (onDragOverPet) {
          const isOverPet = gesture.dy < -80;
          if (isOverPet) {
            const deltaX = Math.abs(gesture.dx - lastPos.current.x);
            const deltaY = Math.abs(gesture.dy - lastPos.current.y);
            totalRub.current += (deltaX + deltaY);

            // Require 300 pixels of rubbing movement to change image
            if (totalRub.current > 300 && !isRubbingTriggered.current) {
              isRubbingTriggered.current = true;
              onDragOverPet(true);
            }
          }
        }
        lastPos.current = { x: gesture.dx, y: gesture.dy };
      },
      onPanResponderRelease: (e, gesture) => {
        pan.flattenOffset();

        // If they rubbed enough, count it as a success regardless of where they release
        if (totalRub.current > 300) {
          onDropOnPet();
          RNAnimated.timing(scale, { toValue: 0, duration: 200, useNativeDriver: false }).start();
          setTimeout(() => {
            pan.setValue({ x: 0, y: 0 });
            RNAnimated.spring(scale, { toValue: 1, useNativeDriver: false }).start();
          }, 1000);
        } else {
          if (onDragOverPet) onDragOverPet(false);
          RNAnimated.spring(scale, { toValue: 1, useNativeDriver: false }).start();
          RNAnimated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }

        // Reset states
        if (onDragOverPet) onDragOverPet(false);
        totalRub.current = 0;
        isRubbingTriggered.current = false;
      },
    })
  ).current;

  return (
    <RNAnimated.View
      {...panResponder.panHandlers}
      style={{
        position: 'absolute',
        left: initialX,
        top: initialY,
        transform: [...pan.getTranslateTransform(), { scale }],
        zIndex: 10
      }}
    >
      <Image source={image} style={{ width: size, height: size }} resizeMode="contain" />
    </RNAnimated.View>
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
    <Animated.View style={[{ position: 'absolute', top: '60%', left: '50%', marginLeft: -(size / 2), marginTop: -(size / 2) }, animatedStyle]}>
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
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 1 }}>
      {hearts.map((h) => (
        <SingleHeart key={h.id} {...h} />
      ))}
    </View>
  );
};

// Generates some cute UI bubbles using CSS!
const SoapyBubbles = () => {
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={[styles.bubble, { width: 60, height: 60, top: 40, left: 30 }]} />
      <View style={[styles.bubble, { width: 80, height: 80, top: 80, right: 20 }]} />
      <View style={[styles.bubble, { width: 40, height: 40, top: 130, left: 80 }]} />
      <View style={[styles.bubble, { width: 50, height: 50, top: 160, right: 60 }]} />
      <View style={[styles.bubble, { width: 70, height: 70, top: 180, left: 40 }]} />
      <View style={[styles.bubble, { width: 45, height: 45, top: 20, right: 80 }]} />
    </View>
  );
};

export interface CleaningScreenProps {
  onBack: () => void;
  onClean: () => void;
  onBathStateChange?: (bathing: boolean) => void;
}

export const CleaningScreen = ({ onBack, onClean, onBathStateChange }: CleaningScreenProps) => {
  const cleanValue = useSelector((state: RootState) => state.pet.clean);
  const petScale = useSharedValue(1);
  const petTranslateY = useSharedValue(0);
  const [soapedType, setSoapedType] = useState<'soap' | 'shampoo' | null>(null);
  const [isNewlyCleaned, setIsNewlyCleaned] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  const [activeHoverTool, setActiveHoverTool] = useState<'soap' | 'shampoo' | 'towel' | null>(null);
  const bathMusicRef = useRef<Sound | null>(null);

  useEffect(() => {
    // Setup Bath sound
    const asset = Image.resolveAssetSource(require('./assets/music/bath.mp3'));
    const uri = asset ? asset.uri : '';

    const sound = new Sound(uri, '', (error) => {
      if (error) {
        console.log('failed to load bath sound', error);
        return;
      }
      sound.setNumberOfLoops(-1); // Loop forever
      sound.setVolume(1.0); // Full volume
    });

    bathMusicRef.current = sound;

    return () => {
      sound.release();
      if (onBathStateChange) onBathStateChange(false);
    };
  }, [onBathStateChange]);

  const isBathing = activeHoverTool === 'soap' || activeHoverTool === 'shampoo';

  useEffect(() => {
    if (onBathStateChange) onBathStateChange(isBathing);

    if (bathMusicRef.current && bathMusicRef.current.isLoaded()) {
      if (isBathing) {
        bathMusicRef.current.play();
      } else {
        bathMusicRef.current.pause();
        bathMusicRef.current.setCurrentTime(0);
      }
    }
  }, [isBathing, onBathStateChange]);

  const handleSoapDrop = () => {
    setSoapedType('soap');
    // Removed bounce animation
  };

  const handleShampooDrop = () => {
    setSoapedType('shampoo');
  };

  const handleTowelDrop = () => {
    setSoapedType(null);
    onClean();

    setIsNewlyCleaned(true);
    setShowHearts(false);

    setTimeout(() => {
      setIsNewlyCleaned(false); // Make character happy (reverts to normal/happy based on cleanValue)
      setShowHearts(true);
    }, 1000); // Changed from 3000 to 1000 (1 second)

    setTimeout(() => {
      setShowHearts(false);
    }, 5000); // Show hearts for 4 seconds total
  };

  let petImageSource = require('./assets/normal.png');
  if (activeHoverTool === 'soap') {
    petImageSource = require('./assets/bath-1.png');
  } else if (activeHoverTool === 'shampoo') {
    petImageSource = require('./assets/bath-2.png');
  } else if (activeHoverTool === 'towel') {
    petImageSource = require('./assets/bath-4.png');
  } else if (soapedType === 'shampoo') {
    petImageSource = require('./assets/bath-2.png');
  } else if (soapedType === 'soap') {
    petImageSource = require('./assets/bath-1.png');
  } else if (isNewlyCleaned) {
    petImageSource = require('./assets/bath-4.png'); // Keep bath-4 for 3s after towel
  } else if (cleanValue < 60) {
    petImageSource = require('./assets/dirty.png');
  } else if (cleanValue >= 90) {
    petImageSource = require('./assets/happy.png');
  }

  const animatedPetStyle = useAnimatedStyle(() => ({
    transform: [{ scale: petScale.value }, { translateY: petTranslateY.value }]
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <ImageBackground source={require('./assets/bathroom_bg.png')} style={styles.cleaningScreen} resizeMode="cover">

        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 20, paddingTop: 15 }}>
            <BackButton3D onPress={onBack} />

            <View style={styles.miniProgressContainer}>
              <Image source={require('./assets/bath.png')} style={{ width: 25, height: 25, marginRight: 8 }} resizeMode="contain" />
              <View style={styles.miniProgressBarBg}>
                <Animated.View style={[styles.miniProgressBarFill, { width: `${cleanValue}%` }]} />
              </View>
              <Text style={styles.miniProgressText}>{cleanValue}%</Text>
            </View>
          </View>

          {/* Middle Area for the Pet */}
          {showHearts && <FloatingHearts />}
          <View style={[styles.cleanPetContainer, { zIndex: 10 }]}>
            <Animated.View style={[animatedPetStyle, { position: 'relative' }]}>
              <Image source={petImageSource} style={styles.cleanPetImage} resizeMode="contain" />
              {/* Bubbles removed as requested */}
            </Animated.View>
          </View>

          {/* Bottom Area / Shelf for Tools */}
          <View style={[styles.toolsArea, { zIndex: 100 }]}>
            <DraggableItem image={require('./assets/soap.png')} initialX={width * 0.15 - 45} initialY={20} onDropOnPet={handleSoapDrop} onDragOverPet={(over) => setActiveHoverTool(over ? 'soap' : null)} size={90} />
            <DraggableItem image={require('./assets/sampu.png')} initialX={width * 0.5 - 45} initialY={20} onDropOnPet={handleShampooDrop} onDragOverPet={(over) => setActiveHoverTool(over ? 'shampoo' : null)} size={90} />
            <DraggableItem image={require('./assets/towel.png')} initialX={width * 0.85 - 45} initialY={20} onDropOnPet={handleTowelDrop} onDragOverPet={(over) => setActiveHoverTool(over ? 'towel' : null)} size={90} />
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  cleaningScreen: {
    flex: 1,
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
    backgroundColor: '#0ABDE3',
    borderRadius: 5,
  },
  miniProgressText: {
    fontWeight: '900',
    color: '#2D3436',
    fontSize: 14,
  },
  cleanPetContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 200,
  },
  cleanPetImage: {
    width: 300,
    height: 300,
  },
  toolsArea: {
    height: 200,
    width: '100%',
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.85)', // Increased opacity for better visibility
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderTopWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  bubble: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#48DBFB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  showerContainer: {
    position: 'absolute',
    top: 0,
    left: width / 2 - 80,
    width: 160,
    height: '100%',
    zIndex: 1,
  },
  waterDrop: {
    position: 'absolute',
    width: 4,
    height: 20,
    backgroundColor: 'rgba(10, 189, 227, 0.6)',
    borderRadius: 2,
  }
});
