import { joinHandler }       from './handlers/join.handler.js';
import { leaveHandler }      from './handlers/leave.handler.js';
import { lobbyHandler }      from './handlers/lobby.handler.js';
import { gameHandler }       from './handlers/game.handler.js';
import { answerHandler }     from './handlers/answer.handler.js';
import { reconnectHandler }  from './handlers/reconnect.handler.js';
import { disconnectHandler } from './handlers/disconnect.handler.js';
import { normalModeHandler } from './handlers/normalMode.handler.js';

export function registerHandlers(socket, io) {
  joinHandler(socket, io);
  leaveHandler(socket, io);
  lobbyHandler(socket, io);
  gameHandler(socket, io);
  answerHandler(socket, io);
  reconnectHandler(socket, io);
  normalModeHandler(socket, io);

  // Disconnect is a built-in Socket.IO event, registered last.
  socket.on('disconnect', () => disconnectHandler(socket, io));
}