function slugify(text) {
    if (!text) return '';
    return text.toString().toLowerCase().trim()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Enlever accents
        .replace(/\s+/g, '-')           // Remplacer espaces par -
        .replace(/[^\w-]+/g, '')       // Enlever tout ce qui n'est pas mot/-
        .replace(/--+/g, '-');          // Enlever -- multiples
}

module.exports = { slugify };
