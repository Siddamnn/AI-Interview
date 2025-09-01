# 🤖 MockInterviewAI

> **Transform your interview skills with AI-powered practice sessions**

[![Next.js](https://img.shields.io/badge/Next.js-15.3.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Google AI](https://img.shields.io/badge/Google_AI-Gemini_2.5_Pro-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)

## ✨ Features

- **🎯 Personalized Interviews** - Upload your resume and job description for tailored questions
- **🤖 AI-Powered Feedback** - Get instant, constructive feedback on your answers
- **📄 Resume Analysis** - Smart parsing of PDF resumes for context-aware questioning
- **💬 Interactive Chat** - Natural conversation flow with real-time responses
- **📊 Progress Tracking** - Review your complete interview transcript
- **🎨 Modern UI** - Beautiful, responsive design with smooth animations
- **⚡ Fast & Reliable** - Built with Next.js 15 and optimized performance
- **🔄 Retry Logic** - Robust error handling for uninterrupted practice

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google AI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MockInterviewAI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   Add your Google AI API key to `.env`:
   ```env
   GOOGLE_AI_API_KEY=your_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:9002](http://localhost:9002)

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start development server with Turbopack
npm run genkit:dev       # Start Genkit development mode
npm run genkit:watch     # Start Genkit with file watching

# Production
npm run build           # Build for production
npm run start          # Start production server

# Code Quality
npm run lint           # Run ESLint
npm run typecheck      # TypeScript type checking
```

## 🏗️ Project Structure

```
src/
├── ai/                 # AI flows and configuration
│   ├── flows/          # Genkit AI flows
│   ├── genkit.ts       # AI configuration
│   └── dev.ts          # Development utilities
├── app/                # Next.js app directory
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main interview page
│   └── globals.css     # Global styles
├── components/         # React components
│   ├── ui/             # Reusable UI components
│   └── chat-message.tsx # Chat interface
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
└── types/              # TypeScript definitions
```

## 🧠 How It Works

1. **Upload Resume** - Drag & drop your PDF resume for analysis
2. **Add Job Description** - Paste the job description you're targeting
3. **Start Interview** - AI generates relevant questions based on your profile
4. **Answer Questions** - Respond naturally in the chat interface
5. **Get Feedback** - Receive instant analysis and improvement suggestions
6. **Review & Print** - Access your complete interview transcript

## 🎨 Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **AI**: Google Gemini 2.5 Pro via Genkit
- **Icons**: Lucide React
- **File Handling**: Browser FileReader API for PDF processing
- **State Management**: React hooks and context

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_AI_API_KEY` | Google AI API key for Gemini | ✅ Yes |
| `NODE_ENV` | Environment mode | No |

### Customization

- **AI Model**: Update model in `src/ai/genkit.ts`
- **Styling**: Modify theme in `tailwind.config.ts`
- **Components**: Customize UI in `src/components/ui/`

## 📱 Screenshots

*Coming soon - Add screenshots of your app in action*

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: [your-email@example.com](mailto:your-email@example.com)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/MockInterviewAI/issues)
- 📖 Docs: [GitHub Documentation](https://github.com/your-username/MockInterviewAI/wiki)

## 🙏 Acknowledgments

- [Google AI](https://ai.google.dev/) for powerful language models
- [Vercel](https://vercel.com/) for excellent Next.js framework
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Lucide](https://lucide.dev/) for clean, consistent icons

---

<div align="center">
  <strong>Ready to ace your next interview? Start practicing with MockInterviewAI! 🚀</strong>
</div>
