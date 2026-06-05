NairaVault — React Frontend
Production-grade React SPA for the NairaVault fintech backend.
🗂️ File Structure
src/
├── index.js                   # React entry point
├── index.css                  # Design system (variables, resets, utilities)
├── App.jsx                    # Root layout + router shell
├── context/
│   └── AuthContext.jsx        # Global auth state (JWT, user)
├── utils/
│   └── api.js                 # Axios instance + all API functions
├── components/
│   ├── UI.jsx                 # Shared components (BalanceCard, Modal, PinInput etc.)
│   └── Sidebar.jsx            # Desktop sidebar + mobile tab bar
└── pages/
    ├── AuthPage.jsx           # Login / Register / Forgot Password
    ├── Dashboard.jsx          # Home screen with balance + activity
    ├── TransferPage.jsx       # 3-step P2P transfer flow
    ├── DepositPage.jsx        # Card deposit + virtual account
    ├── WithdrawPage.jsx       # Bank withdrawal with verification
    ├── TransactionsPage.jsx   # History with filters + pagination
    ├── SavingsPage.jsx        # View + create + manage savings plans
    └── ProfilePage.jsx        # KYC, PIN, password, settings
⚡ Quick Start
bash# 1. Enter the project
cd fintech-frontend

# 2. Install dependencies
npm install

# 3. Configure API URL (optional — defaults to localhost:5000)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# 4. Start dev server
npm start
# Opens at http://localhost:3000

Make sure the backend is running at localhost:5000 first!

🎨 Design System
Palette: Deep Forest Green + Hammered Gold on Cream
Fonts: Cormorant Garamond (display) · Syne (UI) · DM Sans (body)
Responsive: Sidebar layout on desktop, bottom tab bar on mobile
📱 Pages
PageWhat it doesLogin/RegisterFull auth flow with forgot passwordDashboardBalance card, stats, activity chart, quick actionsTransfer3-step: recipient → amount → PIN confirmationDepositPaystack card checkout + virtual bank account setupWithdrawBank lookup, amount, fee preview, PIN confirmationHistoryPaginated transactions with type/status filtersSavingsPlan cards, create flex/fixed plans, top-up, withdrawProfileKYC/BVN submission, PIN management, password change
🔗 API Connection
All API calls are in src/utils/api.js. The axios interceptor:

Automatically attaches JWT to every request
Silently refreshes expired access tokens using the refresh token
Redirects to login on auth failure
Shows toast notifications for errors

🔒 Auth Flow

User logs in → receives accessToken (15min) + refreshToken (7d)
Both stored in localStorage
On 401, interceptor auto-refreshes → rotates both tokens
On logout → tokens blacklisted server-side