# UI/UX Design Document — Water Quality Screening Mobile App

## 1. Project Overview

A modern mobile application for monitoring water quality in real time using ESP32-connected sensors (temperature, pH, TDS, turbidity). The app enables users to view live sensor readings, receive alerts, review historical trends, and assess whether water is safe based on configurable thresholds.

## 2. Design Goals

* Clean, minimal, modern interface
* Easy to read live sensor dashboard
* Fast navigation with low learning curve
* Color-coded status indicators
* Mobile-first design (Android/iOS)
* Accessible for non-technical users

## 3. Design Style Guide

### Visual Style

* Modern card-based layout
* Rounded corners (16–24px)
* Soft shadows
* Spacious padding
* Simple iconography
* Bottom navigation

### Color Palette

* Primary: #0EA5E9 (Sky Blue)
* Secondary: #14B8A6 (Teal)
* Success: #22C55E (Green)
* Warning: #F59E0B (Amber)
* Danger: #EF4444 (Red)
* Background: #F8FAFC
* Text Primary: #0F172A
* Text Secondary: #64748B

### Typography

* Headings: Inter / SF Pro Bold
* Body: Inter Regular
* Button: Medium

## 4. Information Architecture

### Main Navigation (Bottom Tab)

1. Dashboard
2. History
3. Alerts
4. Settings

## 5. Screen Specifications

### A. Splash Screen

Purpose: Brand loading screen.
Components:

* App logo (water droplet + analytics icon)
* App name
* Loading animation

### B. Dashboard Screen (Main Screen)

Purpose: Real-time monitoring.
Sections:

* Header

  * Device status
  * Connection indicator
  * Last sync time
* Water Quality Summary Card

  * Overall status: Safe / Warning / Unsafe
  * Circular health score indicator
* Sensor Cards (4-grid)

  * Temperature
  * pH
  * TDS
  * Turbidity
    Each card includes:
* Icon
* Current value
* Unit
* Status color
* Mini sparkline trend

### C. History Screen

Purpose: View historical records.
Components:

* Date range selector
* Line charts
* Filter by sensor
* Export button
* List of recorded measurements

### D. Alerts Screen

Purpose: Notifications.
Components:

* Alert cards
* Severity badge
* Timestamp
* Acknowledge action

### E. Settings Screen

Purpose: System configuration.
Components:

* Threshold settings
* Sensor calibration
* WiFi settings
* Notification preferences
* User profile
* About system

## 6. UX Flow

### Primary User Journey

1. Open app
2. Auto-connect to ESP32 API
3. Dashboard loads current values
4. App evaluates water quality
5. Alerts appear if unsafe
6. User checks history graphs

## 7. Core Components

* Status chip
* Metric card
* Trend chart
* Floating sync button
* Notification toast
* Pull-to-refresh

## 8. Suggested Layout (Dashboard)

* Top App Bar
* Summary card
* 2x2 sensor card grid
* Recent alerts preview
* Bottom navigation

## 9. Modern Features

* Dark mode
* Live refresh every 5 seconds
* Push notifications
* Sensor calibration wizard
* Data export (CSV/PDF)
* AI prediction panel (optional)

## 10. Recommended Tech Stack

For React Native:

* React Native
* Expo
* NativeWind / Tailwind
* React Navigation
* Victory Native / Recharts alternative for charts
* Zustand
* Axios
* AsyncStorage

## 11. Suggested Dashboard Card Content

### Temperature Card

* Current °C
* Normal range label
* Trend graph

### pH Card

* Current pH
* Acidic/Neutral/Alkaline badge

### TDS Card

* Current ppm
* Quality indicator

### Turbidity Card

* Current NTU
* Water clarity status

## 12. UX Recommendations

* Use card animations on data refresh
* Use skeleton loaders while fetching
* Use large touch targets
* Keep actions within thumb reach
* Prioritize readability over dense charts

## 13. MVP Features

* Real-time readings
* Threshold evaluation
* Historical logs
* Alerts
* Settings

## 14. Future Expansion

* Multi-device support
* GIS water source mapping
* Predictive analytics
* Offline sync
* Role-based accounts
