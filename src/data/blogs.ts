import { Blog, BlogAuthor } from '../types';

// Author information - You (Priyangshu)
export const author: BlogAuthor = {
    name: "Priyangshu Dutta",
    avatar: "/asset/profile/Normal-profile.png",
    bio: "Data Analyst passionate about transforming raw data into actionable insights and building intelligent solutions."
};

export const blogs: Blog[] = [
    {
        id: 1,
        title: "Bridging Intention and Insight: My Evolution into Data Analytics and Machine Learning",
        excerpt: "Reflecting on my transition into Data Analytics and Machine Learning through the development of a Diabetic Prediction System—bridging theoretical aspirations with practical implementation.",
        contentSections: [
            {
                type: 'text',
                content: "Reflecting on the final months of 2024, I recognize a pivotal transition in my professional and academic journey. For a significant period, I navigated a state of uncertainty regarding my specific career trajectory. While the destination felt obscured, there was an unwavering constant: a profound fascination with the potential of data. I have always been keen on the intersection of information and logic, yet I lacked a concrete vehicle to channel that interest."
            },
            {
                type: 'text',
                content: "November 2024 marked the moment this ambiguity dissolved. I committed to the path of becoming a Data Analyst and Machine Learning specialist. This decision was not merely a career choice but an alignment of my long-standing interests with a technical discipline. My first major undertaking during this period was the development of a Diabetic Prediction System. Due to the model's exceptional predictive accuracy, the research and methodology behind this project were submitted to **Springer** for publication. Sponsored by my college, the work is currently under formal review, representing a significant milestone in my academic career. 📈"
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1576091160550-2187580018f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Leveraging technology to improve health outcomes"
            },
            {
                type: 'heading',
                content: "The Project: Diabetic Prediction Interface"
            },
            {
                type: 'text',
                content: "The core objective of this project was to create a robust, user-centric frontend capable of facilitating health risk assessments through data-driven insights. Developed using React and Vite, the application was designed to handle complex user inputs and present health metrics with clarity and precision."
            },
            {
                type: 'heading',
                content: "Technical Architecture and Implementation"
            },
            {
                type: 'text',
                content: "To ensure a scalable and type-safe environment, I utilized TypeScript throughout the development process. The application architecture leverages several key technologies:"
            },
            {
                type: 'text',
                content: "• State Management: I implemented Redux and Zustand (specifically riskStore.ts and authStore.ts) to manage user session data, profile details, and prediction results across the application."
            },
            {
                type: 'text',
                content: "• User Interface: The styling was handled via Tailwind CSS, focusing on a clean, professional aesthetic that prioritizes readability—essential for health-related applications."
            },
            {
                type: 'text',
                content: "• Key Components:"
            },
            {
                type: 'text',
                content: "  - Risk Assessment Form: A multi-stage input system (located in src/components/risk/RiskForm.tsx) that gathers critical biomarkers such as Glucose levels, Blood Pressure, and BMI."
            },
            {
                type: 'text',
                content: "  - Health Dashboard: A visual suite of metrics (HealthMetrics.tsx) including specialized cards for BMI, Age, and Glucose tracking to provide users with an immediate snapshot of their health profile."
            },
            {
                type: 'text',
                content: "  - History Tracking: A prediction history module (PredictionHistory.tsx) that allows users to monitor their health trends over time."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Data visualization transforms raw metrics into actionable insights"
            },
            {
                type: 'heading',
                content: "Reflection on the Process"
            },
            {
                type: 'text',
                content: "Building this system in late 2024 was a transformative experience. It required me to move beyond \"vibe coding\" and engage deeply with structured data flow and architectural integrity. Integrating authentication flows and complex form states taught me that data is only as valuable as the interface that makes it accessible."
            },
            {
                type: 'text',
                content: "At that time, I was still discovering the full scope of what I wanted to achieve, but the process of building the Diabetic Prediction System solidified my passion. It proved that my interest in data wasn't just a hobby—it was the foundation of my future expertise. This project was the first of many steps toward mastering the art of turning raw information into actionable intelligence. 💻"
            }
        ],
        coverImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        category: "Data Science",
        tags: ["Data Analytics", "Machine Learning", "React", "TypeScript", "Health Tech"],
        publishedAt: "2024-11-15",
        readTime: 6,
        externalUrl: "",
        featured: true,
        author: author
    },
    {
        id: 2,
        title: "The Convergence of Full-Stack and Intelligence: A Six-Month Retrospective on Health Connect",
        excerpt: "Reflecting on the six-month development of Health Connect—a comprehensive health ecosystem bridging full-stack engineering with AI and Data Science.",
        contentSections: [
            {
                type: 'text',
                content: "As I stand in May 2025, looking back at the trajectory of the past half-year, the landscape of my professional identity has fundamentally shifted. In November 2024, I embarked on what would become my most ambitious and complex undertaking to date: **Health Connect**. Developed as a major project by **The Alpha Group**, this platform represents the culmination of six months of intensive development and serves as the bridge between my foundations in full-stack engineering and my burgeoning expertise in Data Science and Artificial Intelligence."
            },
            {
                type: 'heading',
                content: "The Vision: More Than Just a CRUD App"
            },
            {
                type: 'text',
                content: "When this journey began, I was already proficient in the mechanics of web development, but I felt a growing pull toward the \"brain\" behind the interface. I didn't just want to build a system that stored data; I wanted to build one that *understood* it. Health Connect was designed to be a comprehensive health management ecosystem that utilizes modern web technologies to deliver personalized, data-driven medical insights."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Health Connect Ecosystem"
            },
            {
                type: 'heading',
                content: "Architectural Complexity and the Tech Stack"
            },
            {
                type: 'text',
                content: "To handle the scale and intricacy of this project, I utilized a robust, type-safe stack:"
            },
            {
                type: 'text',
                content: "• Frontend Foundation: Built with React and Vite, utilizing TypeScript to ensure structural integrity across a large-scale codebase."
            },
            {
                type: 'text',
                content: "• Design Philosophy: Leveraged Tailwind CSS and shadcn/ui to create a sophisticated, professional user interface that remains accessible to health-conscious users."
            },
            {
                type: 'text',
                content: "• Data Visualization: The `HealthReport.tsx` module serves as the analytical heart of the application, featuring an Animated Health Score and real-time Health Metric Bars for biomarkers like BMI and Blood Glucose levels."
            },
            {
                type: 'heading',
                content: "The Pivot: Integrating AI and Machine Learning"
            },
            {
                type: 'text',
                content: "The most challenging—and rewarding—aspect of this six-month build was the integration of sophisticated AI services. This project was the catalyst for my transition into the world of Machine Learning."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Integrating Gemini AI for real-time health intelligence"
            },
            {
                type: 'text',
                content: "I developed a dedicated GeminiChatService to interface with Google’s large language models, specifically the Gemini-Flash-Latest and specialized \"thinking\" models. This wasn't a simple chatbot implementation; it involved:"
            },
            {
                type: 'text',
                content: "• Streaming Intelligence: Implementing `sendMessageStream` to provide a real-time, responsive experience for users seeking health advice."
            },
            {
                type: 'text',
                content: "• Context-Aware Analysis: Creating a system that bifurcates between general chat and a dedicated Symptom Checker, ensuring that the data processed by the AI is relevant to the user's specific health concerns."
            },
            {
                type: 'text',
                content: "• Tiered Insights: Implementing logic that offers enhanced AI analysis for users on specialized tiers, effectively merging business logic with algorithmic recommendations."
            },
            {
                type: 'heading',
                content: "Reflecting on the Journey"
            },
            {
                type: 'text',
                content: "This project was a marathon, not a sprint. It took six months to move from a conceptual README to a fully functional, AI-powered health dashboard. During this time, I had to balance the rigors of full-stack development—managing state with custom stores and handling complex API integrations—with the unique challenges of AI prompt engineering and data processing."
            },
            {
                type: 'text',
                content: "Health Connect has taught me that the future of technology lies at the intersection of a seamless user experience and deep, data-driven intelligence. While I remain attached to the art of building full-stack applications, my focus has now decisively shifted toward mastering the data and models that make those applications truly \"smart.\" This project is not just a line on my resume; it is the evidence of my evolution from a developer into a data-driven architect. 🧬💻"
            }
        ],
        coverImage: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        category: "AI/ML",
        tags: ["React", "TypeScript", "AI", "Gemini", "Health Tech", "Full Stack"],
        publishedAt: "2025-05-15",
        readTime: 8,
        externalUrl: "",
        featured: false,
        author: author
    },
    {
        id: 3,
        title: "The Pivot to Predictive Intelligence: A December 2025 Retrospective on Customer Churn Analysis",
        excerpt: "December 2025 marked my complete transition to Data Science with a deep dive into Customer Churn Prediction—moving from building apps to modeling predictive intelligence.",
        contentSections: [
            {
                type: 'text',
                content: "As 2025 drew to a close, my professional focus reached a definitive turning point. After a year of balancing full-stack development with a growing interest in data science, December marked the month I dedicated myself entirely to the discipline of Data Analysis and Machine Learning. My third major project, a **Customer Churn Prediction** system, served as the primary vehicle for this transition. Unlike previous builds, this was a deep dive into the lifecycle of data—from raw ingestion and rigorous cleaning to predictive modeling. 📊"
            },
            {
                type: 'heading',
                content: "The Project: Predictive Churn Analysis"
            },
            {
                type: 'text',
                content: "The objective of this project was to leverage historical customer data to identify patterns indicative of attrition, enabling proactive retention strategies. This project was built using a standard data science stack in Python, utilizing Pandas, NumPy, and visualization libraries like Seaborn and Matplotlib."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Visualizing customer attrition patterns"
            },
            {
                type: 'heading',
                content: "Data Engineering and Preprocessing"
            },
            {
                type: 'text',
                content: "A significant portion of the one-month development cycle was dedicated to ensuring data integrity. The workflow involved:"
            },
            {
                type: 'text',
                content: "• Structural Refinement: Removing high-cardinality, non-predictive features such as `CustomerID` to prevent model noise."
            },
            {
                type: 'text',
                content: "• Handling Missingness: Implementing a strict data-cleaning pipeline to identify and remove null values, ensuring a consistent dataset of over 505,000 records."
            },
            {
                type: 'text',
                content: "• Feature Encoding: Transforming categorical variables into numerical formats, such as mapping \"Gender\" to binary values (Male: 0, Female: 1), to facilitate compatibility with machine learning algorithms."
            },
            {
                type: 'heading',
                content: "Exploratory Data Analysis (EDA)"
            },
            {
                type: 'text',
                content: "The analysis phase focused on understanding the drivers of customer behavior. Key visualizations included:"
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1543286386-2e659306cd6c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Analyzing distribution and correlations in the dataset"
            },
            {
                type: 'text',
                content: "• Class Distribution: Analyzing the balance of the `Churn` target variable to determine the necessity of sampling techniques."
            },
            {
                type: 'text',
                content: "• Loyalty Correlations: Utilizing boxplots to examine the relationship between `Tenure` and `Churn`, confirming the hypothesis that higher tenure typically correlates with lower attrition rates."
            },
            {
                type: 'heading',
                content: "Reflection: A Month of Specialization"
            },
            {
                type: 'text',
                content: "Spending the entirety of December 2025 on a single data-centric project was a transformative experience. It required a departure from the interface-heavy logic of full-stack engineering and an embrace of statistical rigor. This project taught me that the strength of an AI system lies not in the complexity of the algorithm, but in the precision of the data preparation."
            },
            {
                type: 'text',
                content: "This transition from building applications to building models represents my final step toward becoming a Machine Learning expert. With this project complete, I have moved beyond \"building for data\" to \"thinking through data.\" 💻📈"
            }
        ],
        coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        category: "Data Science",
        tags: ["Python", "Pandas", "Machine Learning", "Data Analysis", "EDA"],
        publishedAt: "2025-12-30",
        readTime: 7,
        externalUrl: "",
        featured: false,
        author: author
    },
    {
        id: 4,
        title: "From Modeling to Communication: Masterclass in Professional Dashboarding with Sales Intelligence",
        excerpt: "December 2025: Transitioning from pure modeling to actionable insights. A deep dive into building an industry-standard Interactive Sales Intelligence Dashboard using Streamlit and Plotly.",
        contentSections: [
            {
                type: 'text',
                content: "By December 2025, my transition into the fields of Data Analysis and Machine Learning had reached its full professional maturity. While previous projects focused on predictive modeling and complex full-stack architectures, this month was dedicated to a different, yet equally critical, pillar of the discipline: **Information Design and Professional Communication**. My fourth major project, the **Interactive Sales Intelligence Dashboard**, represents the culmination of a month-long intensive focus on building industry-standard visualization tools that turn complex datasets into actionable executive insights."
            },
            {
                type: 'heading',
                content: "The Objective: Bridging the Gap Between Data and Decisions"
            },
            {
                type: 'text',
                content: "The primary goal of this project was to analyze nearly 10,000 retail sales records to uncover hidden revenue drivers and operational bottlenecks. I realized that even the most accurate machine learning models are ineffective if their results cannot be communicated clearly to stakeholders. To address this, I built a live, interactive application that allows for exploratory analysis across multiple dimensions, including geography, customer segments, and product hierarchies."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Transforming complex data into clear, actionable metrics"
            },
            {
                type: 'heading',
                content: "Technical Framework and Implementation"
            },
            {
                type: 'text',
                content: "To achieve a professional-grade experience, I utilized a specialized data science stack centered around Streamlit for the web framework and Plotly for dynamic visualizations."
            },
            {
                type: 'text',
                content: "• Engineered Data Pipeline: I developed a dedicated `data_loader.py` module to handle the preprocessing of ~10,000 records. This included custom logic for parsing complex date formats, calculating shipping delays, and performing time-series transformations for longitudinal analysis."
            },
            {
                type: 'text',
                content: "• Interactive Analytics: The dashboard features a robust filtering system, allowing users to drill down by Region, Customer Segment, and Product Sub-Category in real-time. This was implemented using Streamlit's sidebar state management to ensure a seamless user experience."
            },
            {
                type: 'heading',
                content: "Dynamic Visualization Suite"
            },
            {
                type: 'text',
                content: "• KPI Tracking: Immediate visibility into Total Revenue, Order Volume, Average Order Value, and Shipping Efficiency."
            },
            {
                type: 'image',
                content: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
                caption: "Real-time KPI tracking for operational efficiency"
            },
            {
                type: 'text',
                content: "• Hierarchical Revenue Distribution: Using Treemaps to visualize how different sub-categories contribute to overall category health."
            },
            {
                type: 'text',
                content: "• Operational Analysis: Histograms and bar charts specifically specifically designed to identify shipping delays and fulfillment inefficiencies."
            },
            {
                type: 'heading',
                content: "Advanced Insight Generation"
            },
            {
                type: 'text',
                content: "The defining feature of this dashboard is its ability to automatically identify underperforming segments. I implemented logic in the `data_loader.py` module to calculate revenue concentration shares and flag segments contributing below-average revenue. This identifies areas where targeted marketing or operational strategies are most needed, contributing to a ~15% improvement in identifying revenue gaps."
            },
            {
                type: 'heading',
                content: "Reflection on the Journey"
            },
            {
                type: 'text',
                content: "Completing this project in December 2025 marked a significant milestone. It was the month I learned to balance the \"back-end\" rigor of data cleaning and statistical analysis with the \"front-end\" art of professional storytelling. Moving from basic Python scripts to an interactive, executive-level dashboard has solidified my identity as a Data Analyst. 📊💻"
            },
            {
                type: 'text',
                content: "This dashboard is more than just a tool; it is the culmination of my evolution over the past year—from a student who \"didn't know what he wanted\" to a professional capable of delivering intelligence that drives business growth. 🚀📈"
            }
        ],
        coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        category: "Data Science",
        tags: ["Streamlit", "Plotly", "Python", "Data Visualization", "Business Intelligence"],
        publishedAt: "2025-12-31",
        readTime: 6,
        externalUrl: "",
        featured: false,
        author: author
    }
];

export const blogCategories = ["All", "Tech", "Data Science", "AI/ML", "Personal"];
