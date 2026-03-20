import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }

    return (
        <div className="flex items-center justify-center gap-2 mt-12 py-4">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-xl border transition-all ${
                    currentPage === 1 
                        ? 'text-dark-300 border-dark-100 cursor-not-allowed' 
                        : 'text-dark-600 border-dark-200 hover:border-primary-300 hover:text-primary-600 bg-white'
                }`}
            >
                <FiChevronLeft size={20} />
            </button>

            {startPage > 1 && (
                <>
                    <button
                        onClick={() => onPageChange(1)}
                        className="w-10 h-10 rounded-xl border border-dark-200 text-dark-600 hover:border-primary-300 hover:text-primary-600 bg-white transition-all font-bold text-sm"
                    >
                        1
                    </button>
                    {startPage > 2 && <span className="text-dark-400">...</span>}
                </>
            )}

            {pages.map(page => (
                <button
                    key={page}
                    onClick={() => onPageChange(page)}
                    className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                        currentPage === page
                            ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-100'
                            : 'bg-white text-dark-600 border border-dark-200 hover:border-primary-300 hover:text-primary-600'
                    }`}
                >
                    {page}
                </button>
            ))}

            {endPage < totalPages && (
                <>
                    {endPage < totalPages - 1 && <span className="text-dark-400">...</span>}
                    <button
                        onClick={() => onPageChange(totalPages)}
                        className="w-10 h-10 rounded-xl border border-dark-200 text-dark-600 hover:border-primary-300 hover:text-primary-600 bg-white transition-all font-bold text-sm"
                    >
                        {totalPages}
                    </button>
                </>
            )}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-xl border transition-all ${
                    currentPage === totalPages 
                        ? 'text-dark-300 border-dark-100 cursor-not-allowed' 
                        : 'text-dark-600 border-dark-200 hover:border-primary-300 hover:text-primary-600 bg-white'
                }`}
            >
                <FiChevronRight size={20} />
            </button>
        </div>
    );
}
