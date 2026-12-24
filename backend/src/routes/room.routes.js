import {
  changeRounds,
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  startRoom,
} from '../controllers/room.controller.js';
import {
  validateCreateRoom,
  validateJoinRoom,
  validateRoomCode,
  validateRoomSettings,
} from '../validators/room.validator.js';

export function registerRoomRoutes(router, admissionLimit) {
  router.param('code', validateRoomCode);

  router.post('/rooms', admissionLimit, validateCreateRoom, createRoom);
  router.get('/rooms/:code', getRoom);
  router.post('/rooms/:code/join', admissionLimit, validateJoinRoom, joinRoom);
  router.patch('/rooms/:code', validateRoomSettings, changeRounds);
  router.post('/rooms/:code/start', startRoom);
  router.post('/rooms/:code/leave', leaveRoom);
}
