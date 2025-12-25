# 📸 AnaApp

A mobile application built with React Native and Expo that allows you to read and view photos directly from a USB drive when connected to your phone. Perfect for analog cameras and other devices that store photos on external storage.
The camera used: [Camera](https://www.amazon.es/dp/B0FFZM2RLV)

## ✨ Features

- **USB Photo Reading**: Automatically detects and reads photos from connected USB drives
- **Photo Gallery View**: Browse your photos in a beautiful grid layout
- **Full-Screen Preview**: Tap any photo to view it in full detail
- **Save to Gallery**: Save your favorite photos directly to your device's gallery
- **Auto-Sort**: Photos are automatically sorted by modification date (newest first)

## 🎯 Purpose

AnaApp is specifically designed for analog cameras and other devices that store photos on USB drives or SD cards. Instead of transferring photos through a computer, you can now:

- Connect your USB drive directly to your phone
- View all your photos instantly
- Save them to your phone's gallery with a single tap

Perfect for photographers using analog cameras who want a quick and easy way to access and share their photos on mobile devices.

## 🚀 Getting Started

### Prerequisites

- Node.js and pnpm installed
- Expo CLI installed globally (`pnpm install -g expo-cli`)
- A physical device or emulator for testing

### Installation

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm start
```

### Configuration

Before using the app, you'll need to configure the USB path in `App.js`. Update the `USB_PATH` constant to match your USB drive's mount point:

```javascript
const USB_PATH = 'file:///storage/0000-0000/DCIM/100MEDIA/';
```

On Android, USB drives are typically mounted at paths like:
- `file:///storage/[USB-ID]/DCIM/`
- `file:///storage/[USB-ID]/`

## 📱 Usage

1. Connect your USB drive to your phone using an OTG adapter
2. Open AnaApp
3. Grant the necessary permissions when prompted
4. Tap the "🔄 Actualizar" (Refresh) button to load photos
5. Browse your photos in the grid view
6. Tap any photo to view it full-screen
7. Use the "💾 Guardar en galería" (Save to gallery) button to save photos to your device

## 🛠️ Built With

- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [expo-file-system](https://docs.expo.dev/versions/latest/sdk/filesystem/)
- [expo-media-library](https://docs.expo.dev/versions/latest/sdk/media-library/)

## 📄 License

This project has MIT license.

---

Made with ❤️ for analog photography enthusiasts
