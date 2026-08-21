import React, {
    createContext,
    useCallback,
    useContext,
    useState,
} from 'react';

import LoadingOverlay from '@/components/LoadingOverlay';

type LoadingContextType = {
    loading: boolean;
    showLoading: () => void;
    hideLoading: () => void;
};

const LoadingContext = createContext<LoadingContextType | undefined>(
    undefined
);

type LoadingProviderProps = {
    children: React.ReactNode;
};

export const LoadingProvider = ({
    children,
}: LoadingProviderProps) => {
    const [loading, setLoading] = useState(false);

    const showLoading = useCallback(() => {
        setLoading(true);
    }, []);

    const hideLoading = useCallback(() => {
        setLoading(false);
    }, []);

    return (
        <LoadingContext.Provider
            value={{
                loading,
                showLoading,
                hideLoading,
            }}
        >
            {children}

            <LoadingOverlay open={loading} />
        </LoadingContext.Provider>
    );
};

export const useLoading = () => {
    const context = useContext(LoadingContext);

    if (!context) {
        throw new Error(
            'useLoading must be used within LoadingProvider'
        );
    }

    return context;
};