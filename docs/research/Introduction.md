# Introduction

## 1. Background

Water quality monitoring is essential for public health, environmental conservation, and industrial process control. Traditional monitoring methods rely on laboratory analysis or stationary sensing stations, which are costly, slow, and inaccessible to everyday users. The advent of low-cost microcontrollers such as the ESP32, combined with affordable water quality sensors, has made real-time distributed sensing feasible. However, presenting this data to end-users in a usable, mobile format remains a challenge.

## 2. Problem Statement

Existing IoT water quality solutions typically fall into two categories: web-based dashboards that require constant internet connectivity, or custom embedded displays with limited interactivity. There is a gap for a mobile-first application that communicates directly with an IoT sensor device over a local connection—without requiring cloud infrastructure—while still providing a modern, intuitive user interface with real-time updates, historical tracking, and offline support.

## 3. Objectives

This research focuses on the design and implementation of the mobile application component of a water quality monitoring system. The specific objectives are:

1. **Design a mobile application architecture** using React Native and Expo that supports real-time sensor data display, historical logging, and user configuration.
2. **Implement a direct communication protocol** between the mobile app and an ESP32-based IoT sensor device over Wi-Fi, using HTTP polling.
3. **Develop a data processing pipeline** that ingests raw sensor JSON data, classifies water quality status, and persists readings locally.
4. **Evaluate the communication model** in terms of reliability, latency, connection lifecycle management, and error handling.

## 4. Scope

This paper covers solely the mobile application layer and its communication with the IoT device. It does not cover the hardware design of the ESP32 sensor system, the sensor calibration process, or any cloud backend infrastructure. The focus is on the software architecture of the mobile client and the protocol by which it exchanges data with the embedded sensor.
