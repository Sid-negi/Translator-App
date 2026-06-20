# MyTranslatorApp

A modern web-based translation application with FAQ chatbot integration.

## 🌍 Features

- **Real-time Translation**: Translate text between 50+ languages instantly
- **Voice Input**: Speak and get translations in real-time
- **Conversation Mode**: Back-and-forth translation for conversations
- **FAQ Chatbot**: Predefined responses for common questions
- **Translation History**: Keep track of previous translations
- **Dark/Light Mode**: Toggle between themes for comfortable viewing
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- npm v9+
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/MyTranslatorApp.git
cd MyTranslatorApp

# Install dependencies
npm install
```

### Running the Application

```bash
# Start the development server
npm run dev

# For production build
npm run build
npm start
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit the `.env` file with your actual configuration values.

## 📁 Project Structure

```
my-translator-app/
├── .github/               # GitHub workflows
│   └── workflows/
│       └── nodejs-ci.yml  # CI/CD pipeline
├── .vscode/               # VS Code settings
├── public/                # Static files
├── src/                   # Source code
│   ├── components/        # React components
│   ├── services/          # API services
│   ├── utils/             # Utility functions
│   └── App.js             # Main application
├── .env.example           # Environment template
├── .gitignore             # Files to ignore
├── CONTRIBUTING.md        # Contribution guidelines
├── CHANGELOG.md           # Project history
├── LICENSE                # License file
├── package.json           # Project metadata
├── README.md              # This file
└── requirements.txt       # Python dependencies (if applicable)
```

## 🛠 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm start` - Run production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to contribute.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For questions or support, please open an issue on GitHub.

## 🙏 Acknowledgments

- Translation API providers
- Open-source community
- All contributors