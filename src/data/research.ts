export interface ResearchFigure {
  image: string;
  caption: string;
}

export interface ResearchPaper {
  id: number;
  title: string;
  journal: string;
  status: 'under_review' | 'published' | 'in_progress';
  abstract: string;
  authors: string[];
  year: number;
  figures: ResearchFigure[];
  link?: string;
  doi?: string;
  pdfDownload?: string;
  // Impact fields
  problemStatement: string;
  keyContribution: string;
  impact: string;
  tags: string[];
  datasetSize?: string; // e.g., "1L+ records"
}

export const researchPapers: ResearchPaper[] = [
  {
    id: 1,
    title: "Machine Learning-Based Diabetes Prediction: A Comparative Analysis of Classification Algorithms",
    journal: "Springer",
    status: "under_review",
    abstract: "This research presents a comprehensive comparative study of machine learning algorithms for early diabetes prediction using patient health metrics. We evaluate multiple classification models including Random Forest, XGBoost, and Neural Networks, achieving 97% prediction accuracy with optimized feature engineering and rigorous data preprocessing techniques.",
    authors: [
      "Priyangshu Dutta",
      "Tarak Nath Jana",
      "Anirban Maity",
      "Prajna Bhunia",
      "Arpita Mazumdar"
    ],
    year: 2025,
    problemStatement: "422 million people worldwide have diabetes, yet early detection remains a challenge in healthcare systems",
    keyContribution: "Novel feature engineering approach with comprehensive model comparison achieving 97% prediction accuracy",
    impact: "Enables proactive healthcare intervention, potentially saving lives through early diagnosis and timely treatment",
    datasetSize: "100K+ Records",
    tags: ["Machine Learning", "Healthcare AI", "Classification", "Python", "Data Analysis", "Feature Engineering"],
    figures: [
      {
        image: "/figures/boxplot-before-cleaning.png",
        caption: "Figure 1: Boxplot Analysis Before Data Cleaning - Identifying Outliers"
      },
      {
        image: "/figures/boxplot-after-cleaning.png",
        caption: "Figure 2: Boxplot Analysis After Data Cleaning - Cleaned Dataset"
      },
      {
        image: "/figures/corellation-matrix.png",
        caption: "Figure 3: Correlation Matrix - Feature Relationship Analysis"
      },
      {
        image: "/figures/model-accuracy.png",
        caption: "Figure 4: Model Accuracy Comparison - Performance Metrics"
      }
    ],
    link: undefined, // Will be updated when published on Springer
    doi: undefined,
    pdfDownload: "/research/diabetes_prediction_article.pdf"
  }
  // Add more research papers here as they are published
];
