import "../styles/style.css";

export const metadata = {
  title: "Tsena – Marketplace malgache",
  description: "Mividiana sy mivarota mora amin'i Tsena",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mg">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
