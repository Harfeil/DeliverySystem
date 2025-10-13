# DeliverySystem

🧱 Tech Stack Used:
Backend: .NET
Frontend: React Native Expo (TypeScript)
Database: MySQL
Others: Context API, AsyncStorage, Axios, ExpoLocation, React Navigation

🧠 Design Decisions
⚙️ Architecture

Context API was chosen over Redux for simplicity and performance.

Each major app domain (e.g., User, Cart) has its own provider for clear separation of concerns.

💾 Data Persistence

AsyncStorage ensures user sessions and carts persist across app restarts.

Data automatically syncs when network connection is restored.

🌐 API Integration

Axios is used with a centralized configuration file (api/axios.ts) for cleaner imports and consistent base URLs.

🎨 UI/UX

Clean, responsive layout that adapts to multiple screen sizes.

Consistent color scheme and rounded card design for a modern look.

Platform-specific feedback:

✅ Android → Toast messages

🍎 iOS / Web → Alert popups

🧭 Navigation

React Navigation (Stack + Tabs) ensures smooth and predictable page transitions.

Parameter passing supported for detailed product and order views.

🔐 Authentication

Tokens and user information are stored locally via AsyncStorage for persistent login.

🧑‍🦯 Accessibility

Dynamic font scaling for readability.

Buttons have large touch areas and high contrast for visibility.

⚙️ Setup Instructions
1️⃣ Requirements

Node.js ≥ 18

.NET SDK ≥ 8.0

MySQL Server

Expo CLI: 
npm install -g expo-cli

2️⃣ Clone This Repository

3️⃣ Frontend Setup
Go to the frontend directory:
cd frontend
npm install

Configure your local IP:

Edit api/axios.ts and replace the base URL:

Run the frontend:
npm start

Scan the QR code using the Expo Go app to launch the app on your phone.

4️⃣ Backend Setup
Create the database:

Open MySQL.

Create a database named delivery_db.

Import the SQL file located in:
Backend/DatabaseTable/delivery_db.sql

Go To MyApi Directory
Build and run the API:
cd backend/MyApi
dotnet build
dotnet run

🧩 Core Features

👤 User Registration & Login

🛍️ Browse Products

🛒 Add to Cart & Checkout

📍 Delivery Address Input (manual or via GPS)

🚚 Order Tracking (Preparing → Out for Delivery → Delivered)


