# Future Works

## Certificate Generation (Download Enhancement)
The download button on the History screen currently exports sensor readings as a CSV file. In a future version, it should generate a **PDF certificate** that includes:
- A formal water quality report header with the Tubig Safe branding
- Tabular summary of all sensor parameters (temperature, pH, TDS, turbidity)
- Overall water quality status and percentage score
- Date and time of testing
- A QR code linking to the full dataset or verification page
- Digital signature for tamper-proof verification

## Planned Features

### Real-time Chart Visualization
Restore an interactive chart on the History screen using a proper charting library (e.g., `react-native-chart-kit` or `victory-native`) to display parameter trends over time with filtering by date range and parameter type.

### Push Notifications
Alert users when water quality drops to warning or danger levels, or when the sensor disconnects.

### Multi-Source Support
Allow the app to monitor and switch between multiple sensor units deployed at different locations.

### Cloud Sync & Backup
Sync readings to a cloud backend (Firebase or custom API) for remote monitoring and data persistence across devices.

### User Accounts
Add authentication so users can manage multiple testing sites and access their history from any device.

### Offline Mode with Queue
Queue readings locally when the device is offline and sync when connectivity is restored.

### Water Quality Trends & Insights
Generate weekly/monthly reports with trend analysis and recommendations based on historical data.
