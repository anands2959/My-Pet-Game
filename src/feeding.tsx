import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  SafeAreaView,
  Dimensions,
  ImageBackground,
  ImageSourcePropType,
  PanResponder,
  Animated as RNAnimated,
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
  withRepeat,
  Easing,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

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

    // Fade in quickly, then fade out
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
    <Animated.View style={[{ position: 'absolute', top: '40%', left: '50%', marginLeft: -(size / 2), marginTop: -(size / 2) }, animatedStyle]}>
      <Heart size={size} color={color} fill={color} style={{ shadowColor: color, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 10 }} />
    </Animated.View>
  );
};

const FloatingHearts = () => {
  // Generate 16 hearts exploding radially in all directions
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

interface DraggableFoodProps {
  id: string;
  image: ImageSourcePropType;
  initialX: number;
  initialY: number;
  onDropOnPlate: (id: string) => void;
}

const DraggableFood = ({ id, image, initialX, initialY, onDropOnPlate }: DraggableFoodProps) => {
  const pan = useRef(new RNAnimated.ValueXY()).current;
  const scale = useRef(new RNAnimated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
        pan.setValue({ x: 0, y: 0 });
        RNAnimated.spring(scale, { toValue: 1.2, useNativeDriver: false }).start();
      },
      onPanResponderMove: RNAnimated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gesture) => {
        pan.flattenOffset();
        const dropX = initialX + gesture.dx;
        const dropY = initialY + gesture.dy;

        // Plate ki nayi position (marginTop: -200) ke hisaab se drop zone upar shift kiya gaya hai
        const isOverPlate = dropX > width / 4 && dropX < (width * 3) / 4 && dropY > -250 && dropY < 50;

        if (isOverPlate) {
          RNAnimated.timing(scale, { toValue: 0, duration: 200, useNativeDriver: false }).start(() => {
            onDropOnPlate(id);
          });
        } else {
          RNAnimated.spring(scale, { toValue: 1, useNativeDriver: false }).start();
          RNAnimated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }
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
      <Image source={image} style={{ width: 150, height: 150 }} resizeMode="contain" />
    </RNAnimated.View>
  );
};

export interface FeedScreenProps {
  onBack: () => void;
  onFeed: () => void;
}

const ALL_FOODS = [
  { id: 'apple', image: require('./assets/apple.png') },
  { id: 'meat', image: require('./assets/meat.png') },
  { id: 'banana', image: require('./assets/banana_new.png') },
  { id: 'watermelon', image: require('./assets/watermelon_new.png') },
  { id: 'pizza', image: require('./assets/pizza.png') },
  { id: 'donut', image: require('./assets/donut.png') },
];

export const FeedScreen = ({ onBack, onFeed }: FeedScreenProps) => {
  const hungerValue = useSelector((state: RootState) => state.pet.hunger);
  const [isEating, setIsEating] = React.useState(false);
  const eatingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eatMusicRef = useRef<Sound | null>(null);
  const pendingFeedsRef = useRef(0);
  const petScale = useSharedValue(1);
  const petTranslateY = useSharedValue(0);

  const [availableFoods, setAvailableFoods] = React.useState([...ALL_FOODS]);
  const [currentBatch, setCurrentBatch] = React.useState<any[]>([]);

  React.useEffect(() => {
    loadNextBatch([...ALL_FOODS]);

    // Setup Eat sound
    const asset = Image.resolveAssetSource(require('./assets/music/eat.mp3'));
    const uri = asset ? asset.uri : '';

    const sound = new Sound(uri, '', (error) => {
      if (error) {
        console.log('failed to load eat sound', error);
        return;
      }
      sound.setNumberOfLoops(-1); // Loop forever
      sound.setVolume(1.0); // Full volume
    });

    eatMusicRef.current = sound;

    return () => {
      sound.release();
      // Ensure any pending feeds are processed before unmounting so we don't lose stats
      while (pendingFeedsRef.current > 0) {
        onFeed();
        pendingFeedsRef.current -= 1;
      }
    };
  }, []);

  React.useEffect(() => {
    if (eatMusicRef.current && eatMusicRef.current.isLoaded()) {
      if (isEating) {
        eatMusicRef.current.play();
      } else {
        eatMusicRef.current.pause();
        eatMusicRef.current.setCurrentTime(0);
      }
    }
  }, [isEating]);

  const loadNextBatch = (pool: any[]) => {
    let newPool = [...pool];
    if (newPool.length === 0) {
      newPool = [...ALL_FOODS];
    }
    newPool.sort(() => Math.random() - 0.5);
    const batch = newPool.splice(0, 3);
    
    // Auto arrange into a curve layout
    const arrangedBatch = batch.map((item, index) => {
      let x = 0;
      let y = 0;
      
      if (index === 0) {
        x = 30; // Left
        y = 20; 
      } else if (index === 1) {
        x = width / 2 - 65; // Center (65 is half of 130 image width)
        y = -60; // Higher up to form an arch/curve
      } else if (index === 2) {
        x = width - 160; // Right
        y = 20;
      }
      
      return { ...item, x, y };
    });
    
    setCurrentBatch(arrangedBatch);
    setAvailableFoods(newPool);
  };

  const handleFeed = (id: string) => {
    pendingFeedsRef.current += 1;

    setIsEating(true);
    if (eatingTimeoutRef.current) {
      clearTimeout(eatingTimeoutRef.current);
    }

    eatingTimeoutRef.current = setTimeout(() => {
      setIsEating(false);
      // After eating finishes, process all pending feeds at once
      while (pendingFeedsRef.current > 0) {
        onFeed();
        pendingFeedsRef.current -= 1;
      }
    }, 1500);

    setCurrentBatch(prev => {
      const updated = prev.filter(f => f.id !== id);
      if (updated.length === 0) {
        setTimeout(() => loadNextBatch(availableFoods), 500);
      }
      return updated;
    });
  };

  let petImageSource = require('./assets/normal.png');
  if (isEating) {
    petImageSource = require('./assets/food.png');
  } else if (hungerValue >= 100) {
    petImageSource = require('./assets/happy.png');
  } else if (hungerValue <= 40) {
    petImageSource = require('./assets/sad.png');
  }

  const animatedPetStyle = useAnimatedStyle(() => ({
    transform: [{ scale: petScale.value }, { translateY: petTranslateY.value }]
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <ImageBackground source={require('./assets/dining_bg.png')} style={styles.feedScreen} resizeMode="cover">
        <SafeAreaView style={{ flex: 1 }}>
          {/* Added paddingTop here to fix the alignment at the top! */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 20, paddingTop: 15, zIndex: 100 }}>
            <BackButton3D onPress={onBack} />

            <View style={styles.miniProgressContainer}>
              <Image source={require('./assets/cat-food.png')} style={{ width: 25, height: 25, marginRight: 8 }} resizeMode="contain" />
              <View style={styles.miniProgressBarBg}>
                <Animated.View style={[styles.miniProgressBarFill, { width: `${hungerValue}%` }]} />
              </View>
              <Text style={styles.miniProgressText}>{hungerValue}%</Text>
            </View>
          </View>
          {hungerValue >= 100 && !isEating && <FloatingHearts />}
          <View style={[styles.feedPetContainer, { zIndex: 10 }]}>
            <Animated.View style={animatedPetStyle}>
              <Image source={petImageSource} style={styles.feedPetImage} resizeMode="contain" />
            </Animated.View>
          </View>

          <View style={styles.tableArea}>
            <Image source={require('./assets/plate.png')} style={styles.plateImage} resizeMode="contain" />
            
            {currentBatch.map(food => (
              <DraggableFood 
                key={food.id}
                id={food.id}
                image={food.image} 
                initialX={food.x} 
                initialY={food.y} 
                onDropOnPlate={handleFeed} 
              />
            ))}
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  feedScreen: {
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
    backgroundColor: '#FF4757',
    borderRadius: 5,
  },
  miniProgressText: {
    fontWeight: '900',
    color: '#2D3436',
    fontSize: 14,
  },
  feedPetContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -60,
  },
  feedPetImage: {
    width: 250,
    height: 250,
  },
  tableArea: {
    height: 300,
    width: '100%',
    position: 'relative',
  },
  plateImage: {
    width: 200,
    height: 120,
    alignSelf: 'center',
    marginTop: -200,
  }
});
