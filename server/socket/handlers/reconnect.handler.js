import supabase from '../../config/supabase.js';
import * as roomService from '../../services/room.service.js';
import { buildFinalRankings } from '../../services/scoring.service.js';

export function reconnectHandler(socket, io) {
  socket.on('room:reconnect', async (data = {}) => {
    try {
      const roomCode = data.roomCode ?? data.roomId;
      if (!roomCode) {
        return socket.emit('room:error', { message: 'A room code is required.' });
      }

      const room = await roomService.getRoomState(roomCode);
      const player = room.players?.[socket.userId];

      if (!player) {
        return socket.emit('room:error', {
          message: 'You were not part of this session.',
        });
      }

      if (room.status === 'completed') {
        return socket.emit('room:error', { message: 'This session has already ended.' });
      }

      const updatedPlayers = {
        ...room.players,
        [socket.userId]: { ...player, isConnected: true },
      };

      await roomService.updateRoomState(roomCode, { players: updatedPlayers });

      socket.join(roomCode);
      socket.roomCode = roomCode;

      let question = null;
      if (room.status === 'in_progress') {
        const questionId = room.questionIds?.[room.currentIndex];
        if (questionId) {
          const { data: currentQuestion, error } = await supabase
            .from('questions')
            .select('id, text, difficulty, answer_choices ( id, text, position )')
            .eq('id', questionId)
            .single();

          if (error) throw error;
          question = {
            ...currentQuestion,
            choices: currentQuestion.answer_choices ?? [],
          };
        }
      }

      const rankings = buildFinalRankings(updatedPlayers);

      socket.emit('reconnect:state', {
        roomCode,
        status: room.status,
        mode: room.mode,
        question,
        questionIndex: room.currentIndex ?? 0,
        totalQuestions: room.questionIds?.length ?? 0,
        startTime: room.startTime,
        duration: room.durationMs ? room.durationMs / 1000 : null,
        myScore: player.score ?? 0,
        rankings,
        players: Object.entries(updatedPlayers).map(([userId, currentPlayer]) => ({
          id: userId,
          ...currentPlayer,
        })),
      });

      socket.to(roomCode).emit('room:player_reconnected', {
        userId: socket.userId,
      });
    } catch (error) {
      socket.emit('room:error', {
        message: error.message ?? 'Failed to reconnect.',
      });
    }
  });
}
