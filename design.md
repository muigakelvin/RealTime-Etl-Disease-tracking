# Disease Outbreak Monitor - Design Style Guide

## Design Philosophy

### Color Palette
- **Primary**: Deep Teal (#1e4d4b) - Medical authority and trust
- **Secondary**: Warm Copper (#b87333) - Data visualization and alerts
- **Accent**: Soft Sage (#9caf88) - Healthy/safe indicators
- **Warning**: Muted Amber (#d4a574) - Moderate risk levels
- **Critical**: Dusty Rose (#c48a8a) - High risk alerts
- **Background**: Off-white (#fafafa) - Clean, clinical feel
- **Text**: Charcoal (#2d3748) - High contrast readability

### Typography
- **Display Font**: Tiempos Headline - Bold, authoritative for headers
- **Body Font**: Suisse Int'l - Clean, readable for data and content
- **Monospace**: JetBrains Mono - Technical data and coordinates

### Visual Language
- **Medical Authority**: Clean, clinical aesthetic that conveys trust and professionalism
- **Data-Driven**: Emphasis on clear information hierarchy and readable analytics
- **Global Scale**: World map focus with regional detail capabilities
- **Real-time**: Subtle animations and live data indicators
- **Accessibility**: High contrast ratios and clear visual indicators

## Visual Effects & Styling

### Used Libraries
- **Anime.js**: Smooth transitions for data updates and map interactions
- **ECharts.js**: Professional data visualization with health-themed color schemes
- **p5.js**: Particle effects for outbreak spread visualization
- **Shader-park**: Subtle background effects and data texture overlays
- **Splide.js**: Smooth carousel for disease category cards

### Animation & Effects
- **Map Interactions**: Smooth zoom and pan with momentum-based easing
- **Data Transitions**: Gentle fade-ins for new outbreak markers
- **Loading States**: Pulse animations for real-time data updates
- **Hover Effects**: Subtle lift and glow on interactive elements
- **Chart Animations**: Progressive data reveals with staggered timing

### Header Effect
- **Gradient Background**: Subtle teal-to-sage gradient with animated noise texture
- **Floating Elements**: Soft geometric shapes representing data points
- **Typography Animation**: Character-by-character reveal for main title
- **Status Indicators**: Live pulse dots showing system connectivity

### Interactive Elements
- **Map Markers**: Custom SVG icons with severity-based color coding
- **Filter Buttons**: Soft shadows with active state color transitions
- **Data Cards**: Minimal borders with hover-activated depth shadows
- **Charts**: Interactive tooltips with smooth reveal animations
- **Navigation**: Clean tabs with underline slide transitions

### Responsive Design
- **Mobile-First**: Touch-optimized map controls and chart interactions
- **Breakpoint Strategy**: Fluid layouts that maintain data readability
- **Progressive Enhancement**: Core functionality works without JavaScript
- **Performance**: Optimized asset loading for global accessibility

### Accessibility Features
- **Color Blind Safe**: All critical information uses shape/pattern in addition to color
- **Screen Reader**: Comprehensive ARIA labels for all interactive elements
- **Keyboard Navigation**: Full functionality accessible via keyboard shortcuts
- **High Contrast**: Alternative color scheme for vision accessibility
- **Motion Reduction**: Respect user preferences for reduced motion