# 🌍 TravelMate-AI

**TravelMate-AI** is an AI-powered web application designed to make travel-related communication and information more accessible using Artificial Intelligence.

The application combines a modern React frontend with a Python FastAPI backend and Google's Gemini AI to provide intelligent assistance, language translation, and text extraction.

## ✨ Features

### 🌐 Language Translation
- Translate text between multiple languages.
- AI-powered translation using Google Gemini API.
- Select source and target languages.

### 📷 Image Text Extraction & Translation
- Upload images to extract text using OCR.
- Camera-based text recognition.
- Translate extracted text into the selected language.
- View extracted and translated text.

### 🤖 AI Travel Chatbot
- AI-powered chatbot using Google Gemini.
- Ask travel-related questions.
- Get intelligent responses through a conversational interface.

### 🗺️ Google Maps Integration
- Google Maps API integration.
- Location-based map functionality.
- Explore geographical locations.

### 🔐 User Authentication
- Supabase authentication integration.
- User account management.

### 📜 Translation History
- Save translation results.
- Access previously saved translations.

### ❤️ Favorites
- Save frequently used translations.
- Manage favorite translations.

### 🎨 User Interface
- Responsive React-based interface.
- Easy-to-use navigation.
- Organized travel and translation tools.


## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Python
- FastAPI
- Uvicorn

### AI & Machine Learning
- Google Gemini API
- Tesseract.js (OCR)
  
### Development Tools
- Visual Studio Code
- Git & GitHub
- npm
- Python Virtual Environment

## 📁 Project Structure

```text
travelmate-ai/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── context/
│   │   ├── AppContext.jsx
│   │   └── AuthContext.jsx
│   │
│   ├── pages/
│   │   ├── LandingPage.jsx
│   │   └── AppPages.jsx
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── services/
│   │   ├── api.js
│   │   └── translation.js
│   │
│   └── main.jsx
│
├── server/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── translate.py
│   │   │   ├── chatbot.py
│   │   │   ├── history.py
│   │   │   └── favorites.py
│   │   │
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── auth.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── public/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/suryatejaswinipallaganti/TravelMate-AI
```

Navigate to the project directory:

```bash
cd travelmate-ai
```

### 2. Frontend Setup

Install the required dependencies:

```bash
npm install
```

Create a `.env` file using the frontend `.env.example` if provided.

Configure the required backend API URL.

Start the frontend development server:

```bash
npm run dev
```

### 3. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file based on `.env.example` and configure your API credentials.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend API documentation:

```text
http://127.0.0.1:8000/docs
```

## 🔑 Environment Variables

Configure the required environment variables in your local `.env` files.

For example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Use the actual variable names required by your application configuration.

**Important:** Never upload API keys, passwords, or private credentials to GitHub.

## 🚀 Running the Application

Run the frontend and backend in separate VS Code terminals.

**Terminal 1 – Frontend**

```bash
npm run dev
```

**Terminal 2 – Backend**

```bash
cd server
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

Open the frontend URL displayed in the terminal (usually `http://localhost:5173`).


## 🚀 Future Enhancements

1. **AI-Powered Trip Planner** – Generate personalized travel itineraries based on user preferences, budget, and travel duration.
2. **Real-Time Weather Updates** – Provide live weather forecasts for selected travel destinations.
3. **Smart Travel Expense Tracker** – Track expenses, manage budgets, and generate spending summaries.
4. **Hotel and Flight Booking Integration** – Enable users to explore and book hotels and flights within the application.
5. **Personalized Destination Recommendations** – Suggest travel destinations based on user interests, preferences, and budget.

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes.
5. Submit a pull request.

## 📄 License

This project is intended for educational and development purposes. Add an appropriate open-source license if you plan to distribute it.

---

**Developed with ❤️ using React, Python, FastAPI, and Google Gemini AI.**
