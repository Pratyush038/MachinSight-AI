# MachInsight AI

A privacy-preserving federated predictive-maintenance system that enables multiple factories to collaboratively predict machine failures and Remaining Useful Life (RUL) without sharing sensitive operational data.

## Key Features

*   **Privacy-Preserving Federated Learning**: Train ML models collaboratively across factories without sharing raw data.
*   **Predictive Maintenance**: Accurately predict machine failures and Remaining Useful Life (RUL).
*   **Next.js 14 with App Router**: Leverages the latest features of Next.js for optimal performance and developer experience.
*   **Supabase Integration**: Includes user authentication, database management, and server-side utilities.
*   **Real-Time Monitoring**: Monitor equipment health with advanced visualization and alerting.
*   **Multi-Factory Collaboration**: Enable secure knowledge sharing across industrial sites.
*   **Secure Data Protection**: Enterprise-grade encryption ensures operational data sovereignty.

## Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/)
*   **Machine Learning**: Federated Learning, TensorFlow/PyTorch
*   **Database**: [Supabase](https://supabase.com/)
*   **UI**: [React](https://reactjs.org/), [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
*   **Visualization**: Recharts, Custom Dashboards
*   **Security**: End-to-End Encryption, Secure Aggregation


## Getting Started

Follow these steps to set up and run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/machinsight-ai.git
cd machinsight-ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase Database

- Create a new Supabase project at [Supabase](https://supabase.com/).
- Copy the migration file contents from `lib/supabase/migrations` to your Supabase project SQL editor.
- Run the migrations.
- Get the Supabase URL, anon key, and admin key from your Supabase project settings.

### 4. Set Up Environment Variables

Create a `.env` file in the root of the project and add the following environment variables. You will need to get these keys from their respective services.

```bash
cp env.example .env
```

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=<your_supabase_url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_supabase_anon_key>
NEXT_PUBLIC_SUPABASE_ADMIN=<your_supabase_admin_key>

# Resend
NEXT_PUBLIC_RESEND_API_KEY=<your_resend_api_key>
NEXT_PUBLIC_RESEND_DOMAIN=<your_resend_domain>

# App
NEXT_PUBLIC_APP_NAME="MachInsight AI"
NEXT_PUBLIC_APP_ICON='/next.svg'

# AI
NEXT_PUBLIC_GEMINI_API_KEY=<your_gemini_api_key>
NEXT_PUBLIC_GOOGLE_API_KEY=<your_google_api_key>


# OpenAI
NEXT_PUBLIC_OPENAI_API_KEY=<your_openai_api_key>

# Tavily
NEXT_PUBLIC_TAVILY_API_KEY=<your_tavily_api_key>

# Ragie
NEXT_PUBLIC_RAGIE_API_KEY=<your_ragie_api_key>


```

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the Application

Open your web browser and navigate to `http://localhost:3000` to view the application.