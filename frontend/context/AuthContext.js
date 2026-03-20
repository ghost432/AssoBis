import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { authAPI } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = Cookies.get('assobis_token');
        if (token) {
            authAPI.me()
                .then(res => setUser(res.data))
                .catch(() => {
                    Cookies.remove('assobis_token');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, mot_de_passe) => {
        const res = await authAPI.login({ email, mot_de_passe });
        if (res.data.token) {
            Cookies.set('assobis_token', res.data.token, { expires: 7 });
            setUser(res.data.user);
        }
        return res.data;
    };

    const register = async (data) => {
        const res = await authAPI.register(data);
        if (res.data.token) {
            Cookies.set('assobis_token', res.data.token, { expires: 7 });
            setUser(res.data.user);
        }
        return res.data;
    };

    const setLoginData = (user, token) => {
        Cookies.set('assobis_token', token, { expires: 7 });
        setUser(user);
    };

    const logout = () => {
        Cookies.remove('assobis_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, setLoginData }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
