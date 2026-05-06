export interface Testimonial {
    id: number;
    name: string;
    role: string;
    company: string;
    image?: string; // URL to profile picture (optional - will show initials if not provided)
    content: string;
    rating?: number; // 1-5 stars (optional)
    linkedIn?: string; // LinkedIn profile URL (optional)
    relationship?: string; // e.g., "Manager", "Colleague", "Client", "Professor"
    featured?: boolean; // Mark as preferred/featured testimonial (shows first on mobile)
    isVisible?: boolean; // Controls visibility on public portfolio (defaults to true)
    companyLogo?: string; // URL to company logo image (watermark behind card)
    companyLogoOpacity?: number; // 0-1, max opacity of logo at top of card (default 0.08)
}

// Add your testimonials here when you receive them
// Example format:
// {
//   id: 1,
//   name: "John Doe",
//   role: "Senior Data Scientist",
//   company: "Google",
//   image: "/testimonials/john-doe.jpg", // or external URL
//   content: "Priyangshu is an exceptional data analyst with a keen eye for detail...",
//   rating: 5,
//   linkedIn: "https://linkedin.com/in/johndoe",
//   relationship: "Manager"
// }

export const testimonials: Testimonial[] = [
    // SAMPLE DATA - Remove or replace with real testimonials later!
    // {
    //     id: 1,
    //     name: "Dr. Anirban Maity",
    //     role: "Associate Professor",
    //     company: "Global Institute of Science & Technology",
    //     content: "Priyangshu demonstrated exceptional analytical skills during his research work. His ability to process large datasets and derive meaningful insights is remarkable for a student at his level. I'm confident he'll make significant contributions to the data science field.",
    //     rating: 5,
    //     relationship: "Professor",
    //     featured: true
    // },
    // {
    //     id: 2,
    //     name: "Rahul Sharma",
    //     role: "Team Lead - AI/ML",
    //     company: "Euphoria GenX",
    //     content: "During his internship, Priyangshu showed great initiative and delivered a diabetes prediction model with 97% accuracy. His code quality and documentation were impressive. He's a quick learner with a strong work ethic.",
    //     rating: 5,
    //     linkedIn: "https://linkedin.com/in/example",
    //     relationship: "Manager"
    // },
    // {
    //     id: 3,
    //     name: "Sneha Patel",
    //     role: "Data Analyst",
    //     company: "TCS",
    //     content: "I collaborated with Priyangshu on multiple hackathon projects. His problem-solving approach and ability to visualize complex data patterns helped our team secure top positions. Great teammate!",
    //     rating: 4,
    //     relationship: "Colleague"
    // },
    // {
    //     id: 4,
    //     name: "Vikram Desai",
    //     role: "Senior Software Engineer",
    //     company: "Infosys",
    //     content: "Priyangshu's full-stack skills combined with his data analysis expertise make him a unique talent. His Health Connect project showcased both technical depth and user-centric thinking.",
    //     rating: 5,
    //     linkedIn: "https://linkedin.com/in/example",
    //     relationship: "Mentor"
    // }
];
