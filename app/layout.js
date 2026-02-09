import './globals.css'

export const metadata = {
  title: 'Stock Analysis Pro',
  description: 'Advanced stock analysis with real-time data',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
