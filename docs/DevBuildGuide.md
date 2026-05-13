# Development Build Guide: Tubig-Safe

This guide explains how to build and maintain the "standalone" version of the Tubig-Safe app. You need this build to use **Bluetooth** and other native hardware features that do not work in the standard Expo Go app.

---

## 1. When do I need this?
*   **Initial Setup**: To enable the Bluetooth Manager for the first time.
*   **New Libraries**: If you run `npm install` for a package that has native code.
*   **Config Changes**: If you change `app.json` (e.g., changing the app name, icon, or permissions).

---

## 2. Core Build Commands

### For Android
Run this in your terminal:
```bash
npx expo run:android
```

### For iOS (macOS only)
Run this in your terminal:
```bash
npx expo run:ios
```

---

## 3. Troubleshooting: Java Version Issues
If the build fails with an error like `Unsupported class file major version`, it means your Java version is too new.

### How to fix on Fedora/Linux:
1.  **Install Java 17**:
    ```bash
    sudo dnf install java-17-openjdk-devel
    ```
2.  **Switch active Java**:
    ```bash
    sudo alternatives --config java
    ```
    *Select the number for Java 17.*
3.  **Set Environment Variable**:
    ```bash
    export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
    ```

---

## 4. The Development Workflow

### Step 1: Start the Server
Run `npm run start` (or `npx expo start`). This starts the "Metro Bundler."

### Step 2: Open the Custom App
Do **not** open Expo Go. Instead, look for the **Tubig Safe** icon on your home screen. Open it directly.

### Step 3: Fast Refresh
While the app is open, you can edit your code in the editor. The app will update **instantly** without needing a new build.

---

## 5. Cleaning the Build
If the build process gets stuck or errors out unexpectedly, you can clean the temporary files and try again:

1.  **Delete the android folder**:
    ```bash
    rm -rf android
    ```
2.  **Re-run the build**:
    ```bash
    npx expo run:android
    ```
    *(Expo will automatically re-create the native folder for you.)*

---

## 6. Prerequisites
Ensure your machine has the following installed:
1.  **Android Studio** (for Android SDK tools).
2.  **Java 17 JDK**.
3.  **Node.js & npm**.
