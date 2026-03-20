import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'react-hot-toast';
import { SocketProvider } from '../context/SocketContext';

export default function App({ Component, pageProps }) {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthProvider>
                <SocketProvider>
                    <Component {...pageProps} />
                </SocketProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            borderRadius: '12px',
                            background: '#1e293b',
                            color: '#f8fafc',
                            fontSize: '14px',
                            fontWeight: '500',
                        },
                        success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
                        error: { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
                    }}
                />
            </AuthProvider>
        </ThemeProvider>
    );
}
