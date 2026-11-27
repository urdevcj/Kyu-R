import * as gameService from '../services/game.service.js';

export function getIo(io) {
  return {
    async startGame(req, res, next) {
      try {
        await gameService.startGame(req.params.roomCode, req.user.uid, io);
        res.status(200).json({ message: 'Game started.' });
      } catch (error) {
        next(error);
      }
    },

    async endGame(req, res, next) {
      try {
        await gameService.endGame(req.params.roomCode, io);
        res.status(200).json({ message: 'Game ended.' });
      } catch (error) {
        next(error);
      }
    },
  };
}