import { randomInt } from 'node:crypto';
import { ROOM_CODE_LENGTH } from './constants.js';

export function generateRoomCode() {
  const range = 10 ** ROOM_CODE_LENGTH;
  return randomInt(0, range).toString().padStart(ROOM_CODE_LENGTH, '0');
}
