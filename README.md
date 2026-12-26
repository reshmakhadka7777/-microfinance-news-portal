# Microfinance News Portal

A dynamic and responsive news portal focused on Nepal's microfinance, banking, economy, business, and technology sectors.

The platform provides a user-friendly interface for readers to explore financial news and an administrative dashboard for managing news articles, categories, and images.

## About the Project

The Microfinance News Portal is a full-stack web application developed using Next.js and MongoDB. It is designed to publish financial news, organize articles into categories, and provide administrators with tools to manage website content.

The application supports dynamic news publishing, image uploads, article searching, and protected administrative access.

## Features

### Public Website
- Responsive homepage for desktop, tablet, and mobile devices.
- Dynamic news articles retrieved from MongoDB.
- Automatic featured news slider.
- Breaking news section.
- Dynamic category navigation.
- News search functionality.
- Individual news detail pages.
- Source attribution with links to original publications.

### Admin Dashboard
- Secure administrator login and logout.
- Protected admin dashboard.
- Create, edit, and delete news articles.
- Create and manage news categories.
- Activate and deactivate categories.
- Manage draft and published articles.
- Mark articles as featured or breaking news.
- Upload and preview news images.

### Image Management
- Cloudinary integration for image storage.
- Upload images directly from a computer.
- Image preview before publishing.
- Secure server-side image upload API.

## News Categories

The portal supports the following categories:

1. Microfinance
2. Banking
3. Economy
4. Business
5. Technology

## Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web framework |
| React.js | User interface development |
| JavaScript | Application programming |
| Tailwind CSS | Responsive styling |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| Cloudinary | Image storage and delivery |
| JWT / Jose | Admin authentication |
| Git and GitHub | Version control |
| Vercel | Deployment platform |

## Project Structure

```text
microfinancenews/
├── public/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── login/
│   │   │   ├── news/
│   │   │   └── categories/
│   │   ├── api/
│   │   │   └── admin/
│   │   ├── category/
│   │   ├── news/
│   │   └── page.js
│   ├── components/
│   │   ├── NewsSearch.js
│   │   └── NewsSlider.js
│   ├── lib/
│   └── models/
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd microfinancenews
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add your own credentials:

```env
MONGODB_URI=your_mongodb_connection_string

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Add the existing authentication/JWT
# environment variable used by src/lib/auth.js
```

Never commit `.env.local` or expose private credentials on GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 6. Build for Production

```bash
npm run build
```

## Database

The application uses MongoDB Atlas to store:

- News articles
- News categories
- Article publication status
- Featured and breaking news information
- Source attribution information
- Cloudinary image URLs

## Image Storage

Cloudinary is integrated to upload and store news images. The application saves the resulting secure image URLs in MongoDB.

## Deployment

The project is prepared for deployment using Vercel.

Production deployment requires configuring the MongoDB, Cloudinary, and authentication environment variables in the hosting platform.

## Project Purpose

This project was developed as a practical full-stack web development project to demonstrate skills in frontend development, backend API development, database integration, authentication, image management, and responsive web design.

## Author

**Developed by:** Reshma Khadka

**Project:** Microfinance News Portal

**Location:** Kathmandu, Nepal

## License

This project is developed for educational and internship assessment purposes.
