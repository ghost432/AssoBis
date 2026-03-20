import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
    return (
        <Html lang="fr">
            <Head>
                <meta charSet="UTF-8" />
                <link rel="icon" href="/01-01.png" />
                <link rel="icon" type="image/png" sizes="32x32" href="/01-01.png" />
                <link rel="apple-touch-icon" href="/01-01.png" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
                <meta name="theme-color" content="#4f46e5" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
