export interface CaseStudyInsight {
  title: string;
  description: string;
  metric?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  heroImage: string;
  subtitle: string;
  problem: string;
  dataDescription: string;
  dataHighlights: { label: string; value: string }[];
  method: string[];
  insights: CaseStudyInsight[];
  businessImpact: string;
  techStack: string[];
  demoLink: string;
  githubLink: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: 'sales-intelligence',
    title: 'Interactive Sales Intelligence Dashboard',
    heroImage: '/certificates/Project4.png',
    subtitle: 'Turning 10,000 retail records into actionable business strategy',
    problem:
      'Retail businesses generate thousands of sales transactions daily, but extracting actionable insights from raw data remains a persistent challenge. Decision-makers lack real-time visibility into revenue drivers, regional performance disparities, and shipping inefficiencies — leading to missed optimization opportunities and reactive rather than proactive strategy.',
    dataDescription:
      'The project analyzes a comprehensive retail sales dataset spanning 2015–2018, containing approximately 9,800 transaction records across multiple dimensions: product categories, customer segments, geographic regions, shipping modes, and temporal patterns.',
    dataHighlights: [
      { label: 'Total Records', value: '~10,000' },
      { label: 'Revenue Analyzed', value: '$2.26M' },
      { label: 'Total Orders', value: '4,922' },
      { label: 'Avg Order Value', value: '$459' },
      { label: 'Product Categories', value: '3 Major' },
      { label: 'Time Span', value: '4 Years' },
    ],
    method: [
      'Data ingestion and cleaning with Pandas — handling missing values, type conversions, and date parsing',
      'Exploratory Data Analysis (EDA) to identify distribution patterns, outliers, and seasonal trends',
      'Multi-dimensional aggregation: revenue by category, region, segment, and shipping mode',
      'Interactive Streamlit dashboard with Plotly for real-time drill-down capabilities',
      'KPI engine with dynamic filtering: users can slice data by any combination of Region, Segment, Category, and Date Range',
      'Shipping analysis pipeline: average delivery times, mode comparisons, and cost-efficiency metrics',
    ],
    insights: [
      {
        title: 'Technology Dominates Revenue',
        description: 'Technology products generate $836K (37% of total revenue), outperforming Furniture ($742K) and Office Supplies ($719K). Within Technology, Phones and Copiers are the highest-margin sub-categories.',
        metric: '$836K',
      },
      {
        title: 'West Region Leads by 2x',
        description: 'The West region drives $725K in revenue — nearly double the South region ($357K). This geographic disparity suggests untapped market potential in underperforming regions.',
        metric: '$725K',
      },
      {
        title: 'Consumer Segment = 50.8%',
        description: 'The Consumer segment accounts for over half of all orders (50.8%), with Corporate (30.4%) and Home Office (18.8%) following. Cross-selling strategies could boost the smaller segments.',
        metric: '50.8%',
      },
      {
        title: 'Standard Class Ships 60% of Orders',
        description: 'Standard Class is the most used shipping mode at 60% of orders, with an average delivery time of 5 days. Same Day shipping represents only 5.4% but has the fastest turnaround.',
        metric: '60%',
      },
    ],
    businessImpact:
      'The dashboard enables stakeholders to identify revenue concentration risks, optimize regional sales strategies, and improve shipping efficiency. Real-time KPI tracking replaces static monthly reports, enabling data-driven decisions within seconds rather than days. The regional analysis alone revealed a 2x performance gap that could inform targeted marketing investments.',
    techStack: ['Python', 'Streamlit', 'Plotly', 'Pandas', 'NumPy', 'Data Visualization', 'Dashboard Design'],
    demoLink: 'https://interactive-sales-intelligence-dashboard.streamlit.app/',
    githubLink: 'https://github.com/Priyangshu713/Interactive-Sales-Intelligence-Dashboard',
  },
  {
    slug: 'customer-churn',
    title: 'Customer Churn Analysis & Prediction',
    heroImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    subtitle: 'Predicting customer attrition before it happens with 93% accuracy',
    problem:
      'Customer churn is one of the most expensive problems in business — acquiring a new customer costs 5–25x more than retaining an existing one. Yet most companies only identify churned customers retroactively, missing the window for intervention. This project tackles the challenge of predicting which customers are likely to churn BEFORE they leave, enabling proactive retention strategies.',
    dataDescription:
      'The analysis uses a large-scale customer dataset with 505,000+ records, containing behavioral features such as usage patterns, transaction history, customer demographics, service interactions, and account tenure.',
    dataHighlights: [
      { label: 'Total Records', value: '505K+' },
      { label: 'Model Accuracy', value: '93%' },
      { label: 'Features Engineered', value: '20+' },
      { label: 'Models Compared', value: '5' },
      { label: 'Churn Rate', value: '~26%' },
      { label: 'Analysis Type', value: 'Classification' },
    ],
    method: [
      'Comprehensive EDA: distribution analysis, class imbalance detection (26% churn rate), and feature correlation mapping',
      'Feature engineering: creating engagement scores, tenure buckets, interaction frequency ratios, and composite risk indicators',
      'Model comparison: Logistic Regression, Decision Tree, Random Forest, SVM, and XGBoost — with hyperparameter tuning via GridSearchCV',
      'XGBoost selected as best performer with 93% accuracy, strong precision/recall balance, and interpretable feature importances',
      'SHAP values and feature importance analysis to identify the top churn drivers',
      'Power BI dashboard for business stakeholders: churn risk segmentation, retention opportunity sizing, and trend monitoring',
    ],
    insights: [
      {
        title: '93% Prediction Accuracy',
        description: 'XGBoost achieves 93% accuracy in predicting customer churn, with a balanced precision-recall tradeoff that minimizes both false positives (unnecessary interventions) and false negatives (missed churners).',
        metric: '93%',
      },
      {
        title: 'Top 3 Churn Drivers Identified',
        description: 'Contract type, tenure, and monthly charges emerge as the strongest predictors. Month-to-month contracts show 3x higher churn risk compared to annual contracts. Short-tenure customers (< 6 months) are the most vulnerable.',
        metric: '3x Risk',
      },
      {
        title: 'High-Risk Segment = 15% of Base',
        description: 'Approximately 15% of the customer base falls in the "high-risk" churn category (>70% predicted probability). Targeting this segment alone could prevent the majority of revenue loss from churn.',
        metric: '15%',
      },
      {
        title: 'Potential Revenue Saved',
        description: 'If even 30% of predicted churners are retained through targeted interventions, the estimated revenue impact is significant. The model pays for itself within one quarter of deployment.',
        metric: '30% Retention',
      },
    ],
    businessImpact:
      'The predictive model transforms churn management from reactive to proactive. Instead of analyzing why customers left, teams can now identify at-risk customers weeks in advance and deploy targeted retention campaigns. The Power BI dashboard provides real-time visibility into churn risk distribution, enabling both strategic planning and operational execution.',
    techStack: ['Python', 'XGBoost', 'Scikit-learn', 'Pandas', 'Power BI', 'SHAP', 'EDA', 'Feature Engineering', 'Machine Learning'],
    demoLink: 'https://github.com/Priyangshu713/Customer-Churn/tree/main',
    githubLink: 'https://github.com/Priyangshu713/Customer-Churn/tree/main',
  },
];
