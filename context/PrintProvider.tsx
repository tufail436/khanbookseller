import React, { useState, useCallback, ReactNode, useContext, createContext, useEffect } from 'react';
import ReactDOM from 'react-dom';

interface PrintContextType {
    print: (content: ReactNode) => void;
}

const PrintContext = createContext<PrintContextType | undefined>(undefined);

export const PrintProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [printingContent, setPrintingContent] = useState<ReactNode | null>(null);

    const print = useCallback((content: ReactNode) => {
        setPrintingContent(content);
    }, []);
    
    useEffect(() => {
        if (printingContent) {
            const handleAfterPrint = () => {
                // Clean up after printing is done or cancelled
                setPrintingContent(null);
            };

            window.addEventListener('afterprint', handleAfterPrint, { once: true });

            // Use a timeout to ensure the content is rendered in the portal
            // before window.print() is called. This prevents blank print dialogs.
            const printTimeout = setTimeout(() => {
                window.print();
            }, 50);

            return () => {
                // Cleanup if component unmounts before printing
                clearTimeout(printTimeout);
                window.removeEventListener('afterprint', handleAfterPrint);
            };
        }
    }, [printingContent]);

    // Ensure this runs only on the client
    const printContainer = typeof window !== 'undefined' ? document.getElementById('print-container') : null;

    return (
        <PrintContext.Provider value={{ print }}>
            {children}
            {printContainer && printingContent && ReactDOM.createPortal(printingContent, printContainer)}
        </PrintContext.Provider>
    );
};

export const usePrinter = (): PrintContextType => {
    const context = useContext(PrintContext);
    if (!context) {
        throw new Error('usePrinter must be used within a PrintProvider');
    }
    return context;
};
