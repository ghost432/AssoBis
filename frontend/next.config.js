/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        domains: ['localhost', 'assobis.be', 'images.unsplash.com', 'randomuser.me', 'avatars.githubusercontent.com'],
    },
    env: {
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    },
    async redirects() {
        return [
            {
                source: '/messages',
                destination: '/dashboard/messages',
                permanent: true,
            },
            {
                source: '/notifications',
                destination: '/dashboard/notifications',
                permanent: true,
            },
            {
                source: '/profil/parametres',
                destination: '/dashboard/parametres',
                permanent: true,
            },
        ]
    },
}

module.exports = nextConfig
