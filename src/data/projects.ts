import { Project } from '../types';

export const projects: Project[] = [
  {
    id: 4,
    title: "Interactive Sales Intelligence Dashboard",
    description: "A live interactive Streamlit dashboard analyzing ~10,000 retail sales records with dynamic Plotly visualizations, KPI tracking, and real-time filtering for revenue insights and shipping analysis.",
    image: "/certificates/Project4.png",
    tags: ["Python", "Streamlit", "Plotly", "Pandas", "Data Analysis", "Dashboard"],
    link: "https://interactive-sales-intelligence-dashboard.streamlit.app/",
    github: "https://github.com/Priyangshu713/Interactive-Sales-Intelligence-Dashboard",
    impact: "Live Dashboard",
    metrics: [
      { label: "Records", value: "10K+" },
      { label: "Visualizations", value: "6+" }
    ],
    featured: true,
    caseStudySlug: 'sales-intelligence'
  },
  {
    id: 3,
    title: "Customer Churn Analysis",
    description: "A comprehensive customer churn analysis project using XGBoost for predictive modeling on a 505K+ record dataset. Includes EDA, feature engineering, model training, and an interactive Power BI dashboard for business insights.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    tags: ["Python", "XGBoost", "Power BI", "Data Analysis", "Machine Learning", "EDA"],
    link: "https://github.com/Priyangshu713/Customer-Churn/tree/main",
    github: "https://github.com/Priyangshu713/Customer-Churn/tree/main",
    impact: "93% Accuracy",
    metrics: [
      { label: "Accuracy", value: "93%" },
      { label: "Data Points", value: "505K+" }
    ],
    featured: false,
    caseStudySlug: 'customer-churn'
  },
  {
    id: 2,
    title: "Health Connect",
    description: "A health information platform, helping users identify potential concerns. A comprehensive health data through diverse metrics and intuitive interfaces.",
    image: "/certificates/Project2.png",
    tags: ["Python", "Scikit-learn", "Django", "Data Analysis", "Machine Learning", "Fine Tuning"],
    link: "https://health-connect-official.vercel.app/",
    github: "https://github.com/Priyangshu713/Health-Connect-App",
    impact: "Full-Stack AI App",
    metrics: [
      { label: "Health Metrics", value: "50+" },
      { label: "AI Models", value: "3" }
    ],
    featured: false,
    badge: "🔥 HOT"
  },
  {
    id: 1,
    title: "Diabetes Prediction Web Application",
    description: "A machine learning-powered web app that predicts diabetes risk from user health data. Includes data cleaning, feature engineering, and model deployment.",
    image: "/certificates/Project1.png",
    tags: ["Python", "Scikit-learn", "Flask", "Data Analysis", "Machine Learning"],
    link: "https://diabetic-prediction-fontend.vercel.app/",
    github: "https://github.com/Priyangshu713/diabetes_prediction",
    impact: "97% Accuracy",
    metrics: [
      { label: "Accuracy", value: "97%" },
      // { label: "Predictions", value: "1K+" },
      { label: "Data Points", value: "100K+" }
    ],
    featured: false
  }
];
