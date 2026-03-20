import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';
import api from '../lib/api';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const connectSocket = useCallback((userId) => {
        const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
            query: { userId },
            transports: ['websocket'],
            withCredentials: true
        });

        newSocket.on('connect', () => {
            console.log('🔌 Connected to Socket.io');
            
            // Charger les notifications initiales
            api.get('/api/messages/notifications')
                .then(res => {
                    setNotifications(res.data);
                    setUnreadCount(res.data.filter(n => !n.lue).length);
                })
                .catch(err => {
                    if (err.response?.status !== 401) {
                        console.error('Erreur notifications:', err);
                    }
                });
        });

        newSocket.on('new_notification', (notification) => {
            setNotifications(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
            
            // Toast notification
            toast.success(notification.titre, {
                icon: '🔔',
                duration: 5000,
                position: 'top-right'
            });
        });

        newSocket.on('admin_notification', (data) => {
            // Uniquement pour les admins (vérifié côté serveur mais on peut doubler ici)
            toast(data.titre, {
                icon: '🛠️',
                duration: 7000,
                position: 'top-right',
                style: {
                    background: '#ef4444',
                    color: '#fff',
                }
            });
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    useEffect(() => {
        if (user && user.id) {
            connectSocket(user.id);
        } else {
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
        }
    }, [user, connectSocket]);

    return (
        <SocketContext.Provider value={{ 
            socket, 
            notifications, 
            unreadCount, 
            setUnreadCount,
            setNotifications 
        }}>
            {children}
        </SocketContext.Provider>
    );
};
