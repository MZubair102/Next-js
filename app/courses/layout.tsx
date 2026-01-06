// app/layout.tsx
import CustomNavbar from "../components/cousrsenavbar"; // adjust path if needed

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <CustomNavbar />
        <main className="pt-22 pb-0 px-0">
          {children}
        </main>
      </body>
    </html>
  );
}