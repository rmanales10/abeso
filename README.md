# Rice Guard: AI-Powered Pest Detection System (Next.js)

A modern web-based application that uses artificial intelligence to detect and identify pests in rice fields in real-time. This Next.js version provides improved performance, better user experience, and modern development practices.

## 🌾 Features

- **Real-time Detection**: Live camera feed with AI-powered object detection using TensorFlow.js
- **Pest Identification**: Advanced machine learning algorithms identify pests and diseases using Google Gemini API
- **Email Notifications**: Automated alerts sent to farmers and agricultural experts
- **SMS Notifications**: Instant text message alerts via SMS API
- **Admin Panel**: Comprehensive management interface for system configuration
- **Detection Filters**: Configurable object detection with custom confidence thresholds
- **Multi-camera Support**: Works with both local webcams and IP cameras
- **Responsive Design**: Mobile-friendly interface for field use
- **Modern Tech Stack**: Built with Next.js, React, TypeScript, and Tailwind CSS

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── identify/      # Pest identification endpoint
│   │   ├── send-notifications/ # Email/SMS notifications
│   │   └── admin/         # Admin panel APIs
│   │       ├── detection-filters/ # Detection filter management
│   │       ├── email-recipients/  # Email recipient management
│   │       └── sms-recipients/    # SMS recipient management
│   ├── admin/             # Admin panel pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main detection page
├── lib/                   # Utility libraries
│   ├── prisma.ts          # Prisma client configuration
│   ├── email.ts           # Email notification service
│   └── sms.ts             # SMS notification service
├── hooks/                 # Custom React hooks
│   └── useDetection.ts    # TensorFlow.js detection hook
└── components/            # Reusable React components

prisma/
└── schema.prisma          # Database schema

scripts/
├── setup.js               # Initial setup script
├── add-recipients.js      # Add sample recipients
└── seed-detection-filters.js # Seed detection filters

public/
└── assets/               # Static assets
    └── images/           # Application images
```

## 🗄️ Database Schema

The application uses MySQL with the following tables:

### DetectionHistory
Stores all detection events and notification results:
- `id`: Unique identifier
- `timestamp`: When the detection occurred
- `commonName`, `scientificName`: Identified pest information
- `category`: Type of organism detected
- `confidenceNote`: AI confidence level
- `keyFeatures`: Identified characteristics
- `safetyNote`: Safety recommendations
- `emailAttempted`, `emailSentCount`, `emailFailedCount`: Email notification stats
- `smsAttempted`, `smsSentCount`, `smsFailedCount`: SMS notification stats
- `imageBase64`: Captured image data
- `hint`: User-provided hints

### DetectionFilter
Controls which objects are detected and their thresholds:
- `id`: Unique identifier
- `objectClass`: Object type (person, bird, cat, etc.)
- `enabled`: Whether to detect this object type
- `confidenceThreshold`: Minimum confidence level (0.1-1.0)
- `description`: Human-readable description

### EmailRecipient & SmsRecipient
Manage notification recipients:
- `id`: Unique identifier
- `email`/`phone`: Contact information
- `name`: Recipient name
- `active`: Whether recipient is active

### SystemConfig
Stores system-wide configuration:
- `smtpConfig`: Email server settings
- `smsConfig`: SMS service settings
- `cameraConfig`: Camera configuration

## 🔧 Detection Filter System

The application includes a sophisticated detection filter system that allows you to:

### Configure Object Detection
- **Enable/Disable Objects**: Toggle detection for specific object types
- **Set Confidence Thresholds**: Adjust minimum confidence levels (10%-100%)
- **Custom Descriptions**: Add helpful descriptions for each object type

### Available Object Types (80 Total)

#### 🌱 People & Animals (11 objects)
- **Person** ✅ (Enabled by default, 50% confidence)
- **Bird** ✅ (Enabled by default, 40% confidence) 
- **Cat** ❌ (Disabled by default)
- **Dog** ❌ (Disabled by default)
- **Horse** ❌ (Disabled by default)
- **Sheep** ❌ (Disabled by default)
- **Cow** ❌ (Disabled by default)
- **Elephant** ❌ (Disabled by default)
- **Bear** ❌ (Disabled by default)
- **Zebra** ❌ (Disabled by default)
- **Giraffe** ❌ (Disabled by default)

#### 🚗 Vehicles (8 objects)
- **Car** ❌ (Disabled by default)
- **Bicycle** ❌ (Disabled by default)
- **Motorcycle** ❌ (Disabled by default)
- **Airplane** ❌ (Disabled by default)
- **Bus** ❌ (Disabled by default)
- **Train** ❌ (Disabled by default)
- **Truck** ❌ (Disabled by default)
- **Boat** ❌ (Disabled by default)

#### 🏗️ Traffic & Infrastructure (5 objects)
- **Traffic Light** ❌ (Disabled by default)
- **Fire Hydrant** ❌ (Disabled by default)
- **Stop Sign** ❌ (Disabled by default)
- **Parking Meter** ❌ (Disabled by default)
- **Bench** ❌ (Disabled by default)

#### ⚽ Sports & Recreation (10 objects)
- **Frisbee** ❌ (Disabled by default)
- **Skis** ❌ (Disabled by default)
- **Snowboard** ❌ (Disabled by default)
- **Sports Ball** ❌ (Disabled by default)
- **Kite** ❌ (Disabled by default)
- **Baseball Bat** ❌ (Disabled by default)
- **Baseball Glove** ❌ (Disabled by default)
- **Skateboard** ❌ (Disabled by default)
- **Surfboard** ❌ (Disabled by default)
- **Tennis Racket** ❌ (Disabled by default)

#### 🍎 Food & Kitchen Items (17 objects)
- **Bottle** ❌ (Disabled by default)
- **Wine Glass** ❌ (Disabled by default)
- **Cup** ❌ (Disabled by default)
- **Fork** ❌ (Disabled by default)
- **Knife** ❌ (Disabled by default)
- **Spoon** ❌ (Disabled by default)
- **Bowl** ❌ (Disabled by default)
- **Banana** ❌ (Disabled by default)
- **Apple** ❌ (Disabled by default)
- **Sandwich** ❌ (Disabled by default)
- **Orange** ❌ (Disabled by default)
- **Broccoli** ❌ (Disabled by default)
- **Carrot** ❌ (Disabled by default)
- **Hot Dog** ❌ (Disabled by default)
- **Pizza** ❌ (Disabled by default)
- **Donut** ❌ (Disabled by default)
- **Cake** ❌ (Disabled by default)

#### 🏠 Furniture & Household (17 objects)
- **Chair** ❌ (Disabled by default)
- **Couch** ❌ (Disabled by default)
- **Potted Plant** ❌ (Disabled by default)
- **Bed** ❌ (Disabled by default)
- **Dining Table** ❌ (Disabled by default)
- **Toilet** ❌ (Disabled by default)
- **TV** ❌ (Disabled by default)
- **Laptop** ❌ (Disabled by default)
- **Mouse** ❌ (Disabled by default)
- **Remote** ❌ (Disabled by default)
- **Keyboard** ❌ (Disabled by default)
- **Cell Phone** ❌ (Disabled by default)
- **Microwave** ❌ (Disabled by default)
- **Oven** ❌ (Disabled by default)
- **Toaster** ❌ (Disabled by default)
- **Sink** ❌ (Disabled by default)
- **Refrigerator** ❌ (Disabled by default)

#### 🎒 Personal Items (12 objects)
- **Backpack** ❌ (Disabled by default)
- **Umbrella** ❌ (Disabled by default)
- **Handbag** ❌ (Disabled by default)
- **Tie** ❌ (Disabled by default)
- **Suitcase** ❌ (Disabled by default)
- **Book** ❌ (Disabled by default)
- **Clock** ❌ (Disabled by default)
- **Vase** ❌ (Disabled by default)
- **Scissors** ❌ (Disabled by default)
- **Teddy Bear** ❌ (Disabled by default)
- **Hair Drier** ❌ (Disabled by default)
- **Toothbrush** ❌ (Disabled by default)

### Managing Filters
1. **Access Admin Panel**: Go to `/admin` in your browser
2. **Navigate to Detection Filters**: Click the "Detection Filters" tab
3. **Configure Settings**: 
   - Toggle objects on/off using checkboxes
   - Adjust confidence thresholds with sliders
   - View descriptions for each object type
4. **Real-Time Updates**: Changes apply immediately to detection

### Database Management
- **Seed Filters**: Run `npm run seed-filters` to populate default filters
- **Reset Filters**: Run `npm run reset-filters` to clear and reseed all 80 COCO-SSD filters
- **Database Schema**: Filters are stored in the `DetectionFilter` table with categories
- **API Endpoints**: 
  - `GET /api/admin/detection-filters` - List all filters (organized by category)
  - `PATCH /api/admin/detection-filters/[id]` - Update specific filter
- **Categories**: Filters are organized into 7 categories for easier management

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MySQL database
- Modern web browser with camera support

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd rice-guard-nextjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # Database
   DATABASE_URL="mysql://username:password@localhost:3306/rice_guard"

   # Google Gemini API
   GEMINI_API_KEY="your_gemini_api_key_here"

   # Email Configuration
   GMAIL_USER="your_email@gmail.com"
   GMAIL_APP_PASSWORD="your_app_password"

   # SMS Configuration
   SMS_API_KEY="your_semaphore_api_key"
   SMS_SENDER_NAME="RiceGuard"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**
```bash
npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Camera Setup
Update the camera URL in `src/app/page.tsx`:
```typescript
const CAMERA_CONFIG = {
  HOSTED_CAMERA_URL: 'http://YOUR_CAMERA_IP:8080/?action=stream',
  // ... other settings
}
```

### Admin Panel
1. Access the admin panel at `/admin`
2. Configure email and SMS recipients
3. View detection history and statistics
4. Monitor system performance

## 🛠️ Technical Details

### Frontend Technologies
- **Next.js 14**: React framework with App Router
- **React 18**: Component-based UI library
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **TensorFlow.js**: Client-side machine learning
- **COCO-SSD**: Pre-trained object detection model

### Backend Technologies
- **Next.js API Routes**: Server-side API endpoints
- **Prisma**: Database ORM
- **MySQL**: Database
- **Google Gemini API**: AI-powered pest identification
- **Nodemailer**: Email functionality (to be implemented)

### AI/ML Components
- **TensorFlow.js**: Browser-based object detection
- **COCO-SSD Model**: Pre-trained object detection
- **Google Gemini API**: Advanced pest identification
- **Real-time Processing**: Live camera feed analysis

## 📱 Usage

### For Farmers
1. Open the application in a web browser
2. Allow camera access when prompted
3. Point camera at rice field area
4. System automatically detects and identifies pests
5. Receive email notifications with detailed information

### For Administrators
1. Access admin panel at `/admin`
2. Configure email and SMS recipients
3. View detection history and statistics
4. Monitor system performance

## 🔒 Security Considerations

- Use environment variables for sensitive configuration
- Implement proper authentication for admin access
- Use HTTPS in production environments
- Regularly update dependencies
- Secure API keys and sensitive configuration

## 🛠️ Development

### Local Development
1. Set up a local MySQL database
2. Configure environment variables
3. Run `npm run dev`
4. Access application at `http://localhost:3000`

### API Endpoints
- `POST /api/identify` - Pest identification
- `GET /api/admin/email-recipients` - Email recipients management
- `GET /api/admin/sms-recipients` - SMS recipients management
- `GET /api/admin/detection-history` - Detection history

## 📊 Database Schema

The application uses the following main models:
- **DetectionHistory**: Stores detection records and notifications
- **EmailRecipient**: Email notification recipients
- **SmsRecipient**: SMS notification recipients
- **SystemConfig**: System configuration settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the admin panel
- Create an issue in the project repository

---

**Rice Guard** - Protecting rice fields with the power of AI 🌾🤖