const { Server } = require('socket.io');

let io;
const userSockets = new Map(); // userId -> [socketId1, socketId2, ...]

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.NODE_ENV === 'production'
                ? ['https://assobis.be', 'https://www.assobis.be']
                : ['http://localhost:3000', 'http://127.0.0.1:3000'],
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    io.on('connection', (socket) => {
        const userId = socket.handshake.query.userId;
        
        if (userId && userId !== 'undefined') {
            socket.join(`user_${userId}`);
            
            // Ajouter aux sockets actifs de l'utilisateur
            const currentSockets = userSockets.get(userId) || [];
            userSockets.set(userId, [...currentSockets, socket.id]);
            
            console.log(`📡 Socket: User ${userId} connected (${socket.id})`);
        }

        socket.on('disconnect', () => {
            if (userId) {
                const currentSockets = userSockets.get(userId) || [];
                const filteredSockets = currentSockets.filter(id => id !== socket.id);
                if (filteredSockets.length > 0) {
                    userSockets.set(userId, filteredSockets);
                } else {
                    userSockets.delete(userId);
                }
                console.log(`📡 Socket: User ${userId} disconnected (${socket.id})`);
            }
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.io non initialisé !');
    }
    return io;
};

const emitToUser = (userId, event, data) => {
    if (io) {
        io.to(`user_${userId}`).emit(event, data);
    }
};

const emitToAdmin = (event, data) => {
    // On pourrait aussi utiliser des rooms pour les admins, 
    // mais pour l'instant on peut filtrer ou envoyer à tout le monde si besoin d'alerte globale
    // Alternative: io.to('admin_room').emit(event, data);
    if (io) {
        io.emit(`admin_${event}`, data);
    }
};

module.exports = { initSocket, getIO, emitToUser, emitToAdmin };
