import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { jwtVerify } from 'jose';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export class SocketService {
  private io: Server | null = null;

  /**
   * Initializes the Socket.io server and attaches it to the provided HTTP server.
   * Handles JWT authentication for all incoming connections.
   */
  init(server: HttpServer) {
    this.io = new Server(server, {
      cors: {
        origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
        credentials: true,
      },
    });

    // Authentication middleware for Socket.io
    this.io.use(async (socket, next) => {
      try {
        const token =
          socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication error: Token missing'));
        }

        const secret = new TextEncoder().encode(env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);

        // Map the 'sub' claim from the JWT to the socket data
        socket.data.userId = payload.sub;
        next();
      } catch (err) {
        logger.error({ err }, 'Socket.io authentication failed');
        next(new Error('Authentication error: Invalid token'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      const userId = socket.data.userId;

      if (userId) {
        // Join a private room unique to this user ID
        socket.join(`user:${userId}`);
        logger.debug(
          { userId, socketId: socket.id },
          'Socket client connected and joined user room',
        );
      }

      socket.on('joinCandidate', (candidateId: string) => {
        if (candidateId) {
          socket.join(candidateId);
          logger.debug(
            { userId, candidateId, socketId: socket.id },
            'Socket client joined candidate room',
          );
        }
      });

      socket.on('disconnect', () => {
        logger.debug({ userId, socketId: socket.id }, 'Socket client disconnected');
      });
    });

    logger.info('Socket.io system initialized');
  }

  /**
   * Direct helper to emit an event to a specific user's private room.
   */
  emitToUser(userId: string, event: string, data: any) {
    this.toUser(userId).emit(event, data);
  }

  /**
   * Returns an emitter targeting a specific user's room.
   */
  toUser(userId: string) {
    return {
      emit: (event: string, data: any) => {
        this.io?.to(`user:${userId}`).emit(event, data);
      },
    };
  }

  /**
   * Emits an event to everyone listening on the candidate room.
   */
  emitToCandidate(candidateId: string, event: string, data: any) {
    this.io?.to(candidateId).emit(event, data);
  }
}

export const socketService = new SocketService();
