export const countries = [
    { code: 'BE', label: 'Belgique', phone: '32' },
    { code: 'FR', label: 'France', phone: '33' },
    { code: 'LU', label: 'Luxembourg', phone: '352' },
    { code: 'CH', label: 'Suisse', phone: '41' },
    { code: 'DE', label: 'Allemagne', phone: '49' },
    { code: 'NL', label: 'Pays-Bas', phone: '31' },
    { code: 'GB', label: 'Royaume-Uni', phone: '44' },
    { code: 'US', label: 'États-Unis', phone: '1' },
    { code: 'CA', label: 'Canada', phone: '1' },
    { code: 'MA', label: 'Maroc', phone: '212' },
    { code: 'DZ', label: 'Algérie', phone: '213' },
    { code: 'TN', label: 'Tunisie', phone: '216' },
    { code: 'SN', label: 'Sénégal', phone: '221' },
    { code: 'CI', label: 'Côte d\'Ivoire', phone: '225' },
    { code: 'CM', label: 'Cameroun', phone: '237' },
    { code: 'CD', label: 'RDC', phone: '243' },
];

export function getFlagEmoji(countryCode) {
    if (!countryCode) return '';
    const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
}
