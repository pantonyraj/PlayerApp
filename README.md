# Player Selection App

A React Native app built with Expo that allows users to select the number of players and enter their names.

## Features

- **Player Count Selection**: Choose from 2, 3, 4, 5, 6, or 8 players
- **Player Name Entry**: Input names for all selected players with validation
- **iOS Optimized**: Built for iOS with React Native and Expo
- **Single Page Flow**: Smooth transition between player selection and name entry

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:

   **On iOS (macOS only):**
   ```bash
   npm run ios
   ```

   **Using Expo Go (any platform):**
   ```bash
   npm start
   ```
   Then scan the QR code with your phone and open in Expo Go app.

   **On Web:**
   ```bash
   npm run web
   ```

## App Flow

1. Select number of players (2, 3, 4, 5, 6, or 8)
2. Enter each player's name
3. Submit to see confirmation
4. Option to start over

## Project Structure

- `app/index.tsx` - Main app component with player selection and name entry
- `app/_layout.tsx` - Root navigation layout

## Technology Stack

- React Native with Expo
- Expo Router for navigation
- TypeScript for type safety
- React Hooks for state management
