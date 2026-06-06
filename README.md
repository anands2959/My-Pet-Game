# MyPet - React Native Virtual Pet 🐾

MyPet is a modern, interactive Tamagotchi-style virtual pet game built with **React Native**. Care for your digital companion by managing its hunger, cleanliness, and energy. Experience rich 3D-styled UI components, dynamic animations, and persistent state management.

## 📸 Screenshots

| ![Home Screen](./screenshots/1.jpeg) | ![Feeding](./screenshots/2.jpeg) |
| :---: | :---: |
| *Interactive Home Dashboard* | *Feeding Time* |

| ![Cleaning](./screenshots/3.jpeg) | ![Sleeping](./screenshots/4.jpeg) |
| :---: | :---: |
| *Bath Time* | *Resting & Recharging* |

## ✨ Features

- **Dynamic Pet Moods:** The pet's mood and animations change based on its current stats (Hunger, Cleanliness, Energy). Keep it happy to see floating stars!
- **Interactive Care:** Feed, clean, and put your pet to sleep. Each action earns you Coins and XP to level up.
- **Rich 3D UI & Animations:** Powered by `react-native-reanimated`, featuring bouncy 3D buttons, glossy progress bars, and floating badges.
- **State Persistence & Offline Decay:** Built with `react-native-mmkv` and Redux Toolkit. Your pet's state is saved locally, and its stats slowly decay over time—even when the app is closed!
- **Sound Effects & Background Music:** Immersive audio experience using `react-native-sound`, complete with a mute toggle.

## 🛠 Tech Stack

- **Framework:** React Native 0.85
- **State Management:** Redux Toolkit (`react-redux`)
- **Local Storage:** `react-native-mmkv`
- **Animations:** `react-native-reanimated`
- **Styling/Gradients:** `react-native-linear-gradient`
- **Icons:** `lucide-react-native`
- **Audio:** `react-native-sound`

## 🚀 Getting Started

### Prerequisites
Make sure you have your React Native environment set up for iOS and/or Android. 

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd my-pet
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **iOS Setup (CocoaPods):**
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

### Running the App

Start the Metro bundler:
```bash
npm start
# or
yarn start
```

Run on Android:
```bash
npm run android
# or
yarn android
```

Run on iOS:
```bash
npm run ios
# or
yarn ios
```

## 🎮 How to Play
- **Hunger:** Keep the red bar full by tapping the "Feed" button.
- **Cleanliness:** Tap "Clean" to give your pet a bath and fill the blue bar.
- **Energy:** When the yellow bar gets low, tap "Sleep" to let your pet recharge.
- **Level Up:** Performing actions grants XP. Collect enough XP to level up your pet and earn coins!
